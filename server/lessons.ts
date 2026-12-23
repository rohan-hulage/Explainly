import { parseDiagram, type Diagram } from '../src/lib/diagrams.ts'
import type { LearningTopic, QuizQuestion } from '../src/types/learning.ts'
import { HttpError } from './httpError.ts'
import { buildLessonPrompt, buildRedrawPrompt, type DiagramGap, type LessonRequest, type UsedDiagram } from './prompts.ts'
import { buildReviewPrompt } from './review.ts'

type Raw = Record<string, unknown>

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const isRecord = (value: unknown): value is Raw => Boolean(value) && typeof value === 'object'
const isText = (value: unknown): value is string => typeof value === 'string' && Boolean(value.trim())
const textOr = <T>(value: unknown, fallback: T) => (typeof value === 'string' ? value : fallback)

/** Models sometimes return an example as an object, so read the sentence out of whatever shape arrives. */
function normalizeExamples(raw: unknown) {
  return list(raw).flatMap((item): { text: string; diagram: Diagram | null }[] => {
    if (isText(item)) return [{ text: item.trim(), diagram: null }]
    if (!isRecord(item)) return []
    const text = [item.text, item.description, item.detail, item.example, item.scenario, item.title].find(isText)
    return text ? [{ text, diagram: parseDiagram(item.diagram) }] : []
  })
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
  const examples = normalizeExamples(raw.examples)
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

const MAX_QUOTA_WAIT_SECONDS = 20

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
    const details = await response.text()
    // 429 means too many requests this minute. Gemini says how long to wait, so do that if it's short.
    const retryDelay = Number(/"retryDelay":\s*"([\d.]+)s"/.exec(details)?.[1] ?? Infinity)
    if (response.status === 429 && retryDelay <= MAX_QUOTA_WAIT_SECONDS && attempt < maxAttempts) {
      await wait(retryDelay * 1000 + 500)
      continue
    }
    console.error(`Gemini request failed (${response.status}): ${details}`)
    if (response.status === 503 || response.status === 429) throw new HttpError(503, 'The lesson writer is busy right now. Please try again in a minute.', 60)
    throw new HttpError(502, 'We could not generate this lesson.')
  }
}

async function writeLesson(request: LessonRequest, apiKey: string, used: UsedDiagram[]) {
  const reply = await askGemini(buildLessonPrompt(request, used), apiKey)
  const raw = isRecord(reply) ? reply : {}
  const missing = [
    ...['title', 'explanation'].filter((field) => !raw[field]),
    ...['steps', 'examples', 'takeaways', 'quiz', 'related'].filter((field) => !Array.isArray(raw[field])),
  ]
  if (missing.length) throw new Error(`Gemini returned an incomplete lesson (missing: ${missing.join(', ')})`)
  return normalizeLesson(raw, request)
}

/** One diagram and what it is about. `example` is -1 for the main diagram. */
interface Drawing { example: number; about: string; diagram: Diagram | null }

/**
 * Finds what a separate fact check says is false, as reasons by example number.
 * If the check itself fails, nothing is rejected, so the lesson isn't lost.
 */
async function findFalseDiagrams(drawings: Drawing[], apiKey: string) {
  const items = drawings.flatMap(({ diagram, ...item }) => (diagram ? [{ ...item, diagram }] : []))
  if (!items.length) return new Map<number, string>()
  const reply = await askGemini(buildReviewPrompt(items), apiKey, 0).catch((error: unknown) => {
    console.error('Could not check the diagrams:', error)
    return null
  })
  // The list sometimes arrives without its wrapper.
  const reviews = list(isRecord(reply) && 'reviews' in reply ? reply.reviews : reply).filter(isRecord)
  return new Map(reviews.flatMap((review): [number, string][] => {
    const item = items[Number(review.diagram)]
    return item && (review.verdict === 'false' || review.verdict === false) ? [[item.example, textOr(review.conflict, 'It was not factually correct.')]] : []
  }))
}

/** Draws the missing diagrams again and returns the ones that can be shown. */
async function redraw(request: LessonRequest, gaps: DiagramGap[], taken: string[], used: UsedDiagram[], apiKey: string) {
  const reply = await askGemini(buildRedrawPrompt(request, gaps, taken, used), apiKey)
  const drawings = list(isRecord(reply) && 'diagrams' in reply ? reply.diagrams : reply).filter(isRecord).flatMap((item): Drawing[] => {
    const gap = gaps[Number(item.index)]
    const diagram = parseDiagram(item.diagram)
    if (!gap || !diagram || (gap.example < 0 && used.some(({ type }) => type === diagram.type))) return []
    return [{ example: gap.example, about: gap.example >= 0 && isText(item.text) ? item.text.trim() : gap.about, diagram }]
  })
  const wrong = await findFalseDiagrams(drawings, apiKey)
  return drawings.filter(({ example }) => !wrong.has(example))
}

/**
 * Writes one lesson with Gemini and returns it checked and ready to display.
 * `used` lists the main diagrams of this topic's other levels, so each level shows something new.
 */
export async function generateLesson(request: LessonRequest, apiKey: string, used: UsedDiagram[]): Promise<LearningTopic> {
  const lesson = await writeLesson(request, apiKey, used)
  let drawings: Drawing[] = [
    { example: -1, about: request.topic, diagram: lesson.diagram ?? null },
    ...lesson.examples.map((about, example) => ({ example, about, diagram: lesson.exampleDiagrams?.[example] ?? null })),
  ]
  const wrong = await findFalseDiagrams(drawings, apiKey)
  drawings = drawings.map((item) => (wrong.has(item.example) ? { ...item, diagram: null } : item))

  const mainType = drawings[0].diagram?.type
  const repeats = used.some(({ type }) => type === mainType)
  const gaps = drawings.flatMap(({ example, about, diagram }): DiagramGap[] => {
    if (example < 0 && repeats) return [{ example, about, problem: `Another level already uses the type "${mainType}".` }]
    if (diagram) return []
    const conflict = wrong.get(example)
    return [{ example, about, problem: conflict ? `An earlier drawing was false: ${conflict}` : 'It was missing or did not follow the format for its type.' }]
  })
  if (gaps.length) {
    const taken = drawings.flatMap(({ diagram }) => diagram?.type ?? [])
    const redrawn = await redraw(request, gaps, taken, used, apiKey).catch((error: unknown) => {
      console.error('Could not redraw diagrams:', error)
      return []
    })
    drawings = drawings.map((item) => redrawn.find(({ example }) => example === item.example) ?? item)
  }

  // Show only examples with a picture, unless none could be drawn. A missing main diagram is better than a false one.
  const [main, ...examples] = drawings
  const drawn = examples.filter(({ diagram }) => diagram)
  const shown = drawn.length ? drawn : examples
  return {
    ...lesson,
    diagram: main.diagram ?? undefined,
    examples: shown.map(({ about }) => about),
    exampleDiagrams: shown.map(({ diagram }) => diagram),
  }
}
