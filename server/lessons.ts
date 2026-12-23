import { parseDiagram, type Diagram } from '../src/lib/diagrams.ts'
import type { LearningTopic, QuizQuestion } from '../src/types/learning.ts'
import { HttpError } from './httpError.ts'
import { buildLessonPrompt, type LessonRequest, type UsedDiagram } from './prompts.ts'
import { buildReviewPrompt } from './review.ts'

type Raw = Record<string, unknown>

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const isRecord = (value: unknown): value is Raw => Boolean(value) && typeof value === 'object'
const isText = (value: unknown): value is string => typeof value === 'string' && Boolean(value.trim())
const textOr = <T>(value: unknown, fallback: T) => (typeof value === 'string' ? value : fallback)

/** Models sometimes return an example as an object, so read the sentence out of whatever shape arrives. */
function normalizeExamples(raw: unknown, mainType: string | undefined) {
  const used = new Set([mainType])
  return list(raw).flatMap((item): { text: string; diagram: Diagram | null }[] => {
    if (isText(item)) return [{ text: item.trim(), diagram: null }]
    if (!isRecord(item)) return []
    const text = [item.text, item.description, item.detail, item.example, item.scenario, item.title].find(isText)
    if (!text) return []
    // Keep each picture distinct: a repeated type is dropped and the sentence stands alone.
    const diagram = parseDiagram(item.diagram)
    if (!diagram || used.has(diagram.type)) return [{ text, diagram: null }]
    used.add(diagram.type)
    return [{ text, diagram }]
  }).sort((a, b) => Number(!a.diagram) - Number(!b.diagram)) // Open on an example with a picture.
}

function normalizeSteps(raw: unknown) {
  return list(raw)
    .map((step) => (isRecord(step) ? [step.title, step.detail].filter(isText).join(': ') : step))
    .filter(isText)
}

function normalizeQuiz(raw: unknown, slug: string) {
  return list(raw).filter(isRecord).map((question, index): QuizQuestion => {
    const options = list(question.options).filter((option): option is string => typeof option === 'string')
    const answer = typeof question.answer === 'number' ? question.answer : options.findIndex((option) => option === question.answer)
    return {
      id: textOr(question.id, `${slug}-q${index + 1}`),
      prompt: textOr(question.prompt, textOr(question.question, 'What did you learn?')),
      options,
      answer: Math.max(0, answer),
      explanation: textOr(question.explanation, 'This answer matches the explanation above.'),
      kind: question.kind === 'true-false' || question.kind === 'scenario' ? question.kind : 'multiple-choice',
    }
  })
}

/** Keeps only the fields the app uses, in the shape it expects. */
function normalizeLesson(raw: Raw, { slug, topic }: LessonRequest): LearningTopic {
  const diagram = parseDiagram(raw.diagram) ?? undefined
  const examples = normalizeExamples(raw.examples, diagram?.type)
  const steps = normalizeSteps(raw.steps)
  const takeaways = list(raw.takeaways).filter(isText)
  const quiz = normalizeQuiz(raw.quiz, slug)
  return {
    slug,
    title: textOr(raw.title, topic),
    category: textOr(raw.category, 'Explore'),
    description: textOr(raw.description, `A clear introduction to ${topic}.`),
    readingTime: typeof raw.readingTime === 'number' ? raw.readingTime : 5,
    explanation: textOr(raw.explanation, `${topic} is easier to understand when you start with the main idea and connect it to a concrete example.`),
    intermediate: textOr(raw.intermediate, undefined),
    advanced: textOr(raw.advanced, undefined),
    story: textOr(raw.story, undefined),
    diagram,
    steps: steps.length ? steps : [`Identify the main question that ${topic} helps answer.`],
    examples: examples.map((example) => example.text),
    exampleDiagrams: examples.map((example) => example.diagram),
    takeaways: takeaways.length ? takeaways : [`Understand the central idea of ${topic} before memorizing details.`],
    quiz: quiz.length ? quiz : [{
      id: `${slug}-q1`,
      prompt: `What is a helpful first step for understanding ${topic}?`,
      options: ['Start with the main idea', 'Memorize every detail first'],
      answer: 0,
      explanation: 'A clear big-picture model gives the smaller details somewhere to fit.',
      kind: 'multiple-choice',
    }],
    related: list(raw.related).filter(isText),
  }
}

const wait = (milliseconds: number) => new Promise((done) => setTimeout(done, milliseconds))

async function askGemini(prompt: string, apiKey: string, temperature = 0.3): Promise<unknown> {
  const maxAttempts = 4
  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        signal: AbortSignal.timeout(45_000),
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: 'You are a precise educational content generator. Return valid JSON only. Never include markdown fences or commentary.' }],
          },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature, responseMimeType: 'application/json' },
        }),
      },
    )
    if (response.ok) {
      const result = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }
      const text = result.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('').trim()
      if (!text) throw new Error('Gemini returned an empty result')
      try {
        return JSON.parse(text) as unknown
      } catch (error) {
        // Now and then the reply isn't valid JSON, usually because of a formula. Another try fixes it.
        if (attempt < maxAttempts) continue
        throw error
      }
    }
    // 503 means Gemini is briefly overloaded, which usually clears within seconds.
    if (response.status === 503 && attempt < maxAttempts) {
      await wait(1000 * 2 ** (attempt - 1))
      continue
    }
    console.error(`Gemini request failed (${response.status}): ${await response.text()}`)
    if (response.status === 503 || response.status === 429) throw new HttpError(503, 'The lesson writer is busy right now. Please try again in a minute.', 60)
    throw new HttpError(502, 'We could not generate this lesson.')
  }
}

async function writeLesson(prompt: string, request: LessonRequest, apiKey: string) {
  const reply = await askGemini(prompt, apiKey)
  const raw = isRecord(reply) ? reply : {}
  const missing = [
    ...['title', 'explanation'].filter((field) => !raw[field]),
    ...['steps', 'examples', 'takeaways', 'quiz', 'related'].filter((field) => !Array.isArray(raw[field])),
  ]
  if (missing.length) throw new Error(`Gemini returned an incomplete lesson (missing: ${missing.join(', ')})`)
  return normalizeLesson(raw, request)
}

/**
 * Removes diagrams that a separate fact check finds false, and says what was wrong with the main one.
 * If the check itself fails, the lesson is kept as it is rather than lost.
 */
async function removeFalseDiagrams(lesson: LearningTopic, topic: string, apiKey: string) {
  const exampleDiagrams = lesson.exampleDiagrams ?? []
  const items = [
    { example: -1, about: topic, diagram: lesson.diagram },
    ...exampleDiagrams.map((diagram, example) => ({ example, about: lesson.examples[example], diagram })),
  ].flatMap(({ diagram, ...item }) => (diagram ? [{ ...item, diagram }] : []))
  if (!items.length) return { lesson }

  const reply = await askGemini(buildReviewPrompt(items), apiKey, 0).catch((error: unknown) => {
    console.error('Could not check the diagrams:', error)
    return null
  })
  // The list sometimes arrives without its wrapper.
  const wrong = list(isRecord(reply) && 'reviews' in reply ? reply.reviews : reply).filter(isRecord).filter((review) => review.verdict === 'false' || review.verdict === false)
  const reasons = new Map(wrong.map((review) => [items[Number(review.diagram)]?.example, textOr(review.conflict, 'It was not factually correct.')]))
  return {
    lesson: {
      ...lesson,
      diagram: reasons.has(-1) ? undefined : lesson.diagram,
      exampleDiagrams: exampleDiagrams.map((diagram, example) => (reasons.has(example) ? null : diagram)),
    },
    mainProblem: reasons.get(-1),
  }
}

/**
 * Writes one lesson with Gemini and returns it checked and ready to display.
 * `used` lists the main diagrams of this topic's other levels, so each level shows something new.
 */
export async function generateLesson(request: LessonRequest, apiKey: string, used: UsedDiagram[]) {
  const prompt = buildLessonPrompt(request, used)
  const draft = await writeLesson(prompt, request, apiKey)
  const type = draft.diagram?.type
  const repeats = used.some((item) => item.type === type)
  // No need to check facts in a draft that is about to be replaced.
  const first = type && !repeats ? await removeFalseDiagrams(draft, request.topic, apiKey) : { lesson: draft }
  if (first.lesson.diagram && !repeats) return first.lesson

  // The main diagram carries the lesson, so try once more if it can't be drawn, repeats another level or is false.
  const problem = first.mainProblem ?? (repeats ? `Another level already uses the type "${type}".` : 'It did not follow the format for its type.')
  try {
    const second = await writeLesson(`${prompt}\n\nAn earlier draft's main diagram was rejected: ${problem}\nDraw a different main diagram that avoids this problem.`, request, apiKey)
    const checked = (await removeFalseDiagrams(second, request.topic, apiKey)).lesson
    if (checked.diagram) return checked
  } catch (error) {
    console.error('Could not improve a lesson:', error)
  }
  // A lesson without a main diagram is better than one with a false one.
  return repeats ? (await removeFalseDiagrams(draft, request.topic, apiKey)).lesson : first.lesson
}
