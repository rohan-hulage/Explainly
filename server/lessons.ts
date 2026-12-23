import { parseDiagram, type Diagram } from '../src/lib/diagrams.ts'
import { buildLessonPrompt, type UsedDiagram } from '../src/services/ai/prompts.ts'
import { HttpError } from './httpError.ts'

/** Models sometimes return an example as an object, so read the sentence out of whatever shape arrives. */
function normalizeExamples(raw: unknown, mainType: string | undefined) {
  const used = new Set([mainType])
  return (Array.isArray(raw) ? raw : []).flatMap((item: unknown): { text: string; diagram: Diagram | null }[] => {
    if (typeof item === 'string') return item.trim() ? [{ text: item.trim(), diagram: null }] : []
    if (!item || typeof item !== 'object') return []
    const record = item as Record<string, unknown>
    const body = [record.text, record.description, record.detail, record.example, record.scenario].find((value): value is string => typeof value === 'string' && Boolean(value.trim()))
    const text = body ?? (typeof record.title === 'string' ? record.title : '')
    if (!text) return []
    // Keep each picture distinct: a repeated type is dropped and the sentence stands alone.
    const diagram = parseDiagram(record.diagram)
    if (!diagram || used.has(diagram.type)) return [{ text, diagram: null }]
    used.add(diagram.type)
    return [{ text, diagram }]
  }).sort((a, b) => Number(!a.diagram) - Number(!b.diagram)) // Open on an example with a picture.
}

export function normalizeGeneratedTopic(topic: Record<string, unknown>, slug: string, requestedTopic: string, level = 'Beginner', intent = 'overview') {
  const conceptText = `${requestedTopic} ${typeof topic.title === 'string' ? topic.title : ''}`.toLowerCase()
  const requestedVisualization = typeof topic.visualization === 'string' ? topic.visualization : 'generic'
  const visualizationAffinities: Record<string, RegExp> = {
    http: /\b(internet|website|web page|dns|http|url)\b/,
    tcpip: /\b(tcp|udp|ip model|tcp\/ip|internet protocol suite)\b/,
    neural: /\b(machine learning|neural network|artificial intelligence|deep learning)\b/,
    binary: /\bbinary search\b/,
    solar: /\b(solar system|planet|planets|orbit)\b/,
    tokenization: /\b(tokenization|tokenizer|tokens?|byte-pair encoding|subword)\b/,
    pcf: /\b(pcf|power apps component framework)\b/,
    spfx: /\b(spfx|sharepoint framework)\b/,
  }
  const safeVisualization = requestedVisualization === 'generic'
    ? 'generic'
    : visualizationAffinities[requestedVisualization]?.test(conceptText)
      ? requestedVisualization
      : 'generic'

  const rawSteps = Array.isArray(topic.steps) ? topic.steps : []
  const normalizedSteps = rawSteps.map((step) => {
    if (typeof step === 'string') return step
    if (step && typeof step === 'object') {
      const item = step as { title?: unknown; detail?: unknown }
      const title = typeof item.title === 'string' ? item.title : ''
      const detail = typeof item.detail === 'string' ? item.detail : ''
      return [title, detail].filter(Boolean).join(': ')
    }
    return ''
  }).filter(Boolean)
  const steps = normalizedSteps.length
    ? normalizedSteps
    : [`Identify the main question that ${requestedTopic} helps answer.`]

  const rawQuiz = Array.isArray(topic.quiz) ? topic.quiz : []
  const normalizedQuiz = rawQuiz.map((item, index) => {
    if (item && typeof item === 'object') {
      const question = item as {
        id?: unknown
        prompt?: unknown
        question?: unknown
        options?: unknown
        answer?: unknown
        explanation?: unknown
        kind?: unknown
      }
      const options = Array.isArray(question.options)
        ? question.options.filter((option): option is string => typeof option === 'string')
        : []
      const answerIndex = typeof question.answer === 'number'
        ? question.answer
        : options.findIndex((option) => option === question.answer)
      return {
        id: typeof question.id === 'string' ? question.id : `${slug}-q${index + 1}`,
        prompt: typeof question.prompt === 'string'
          ? question.prompt
          : typeof question.question === 'string' ? question.question : 'What did you learn?',
        options,
        answer: answerIndex >= 0 ? answerIndex : 0,
        explanation: typeof question.explanation === 'string'
          ? question.explanation
          : 'This answer matches the explanation above.',
        kind: question.kind === 'true-false' || question.kind === 'scenario' ? question.kind : 'multiple-choice',
      }
    }
    return {
      id: `${slug}-q${index + 1}`,
      prompt: 'What did you learn?',
      options: ['Review the explanation', 'Skip this question'],
      answer: 0,
      explanation: 'The explanation above covers this idea.',
      kind: 'multiple-choice',
    }
  })
  const quiz = normalizedQuiz.length
    ? normalizedQuiz
    : [{
        id: `${slug}-q1`,
        prompt: `What is a helpful first step for understanding ${requestedTopic}?`,
        options: ['Start with the main idea', 'Memorize every detail first'],
        answer: 0,
        explanation: 'A clear big-picture model gives the smaller details somewhere to fit.',
        kind: 'multiple-choice',
      }]

  const diagram = parseDiagram(topic.diagram)
  const examples = normalizeExamples(topic.examples, diagram?.type)

  return {
    slug,
    title: typeof topic.title === 'string' ? topic.title : requestedTopic,
    category: typeof topic.category === 'string' ? topic.category : 'Explore',
    description: typeof topic.description === 'string' ? topic.description : `A clear introduction to ${requestedTopic}.`,
    readingTime: typeof topic.readingTime === 'number' ? topic.readingTime : 5,
    color: typeof topic.color === 'string' ? topic.color : 'mint',
    icon: typeof topic.icon === 'string' ? topic.icon : 'sparkles',
    visualization: safeVisualization,
    explanation: typeof topic.explanation === 'string' ? topic.explanation : `${requestedTopic} is easier to understand when you start with the main idea and connect it to a concrete example.`,
    intermediate: typeof topic.intermediate === 'string' ? topic.intermediate : undefined,
    advanced: typeof topic.advanced === 'string' ? topic.advanced : undefined,
    learningLevel: ['Beginner', 'Intermediate', 'Advanced'].includes(level) ? level : 'Beginner',
    learningIntent: ['overview', 'process', 'reason', 'compare', 'example'].includes(intent) ? intent : 'overview',
    analogy: typeof topic.analogy === 'string' ? topic.analogy : `Compare ${requestedTopic} with a familiar system, then notice how the smaller parts work together.`,
    story: typeof topic.story === 'string' ? topic.story : undefined,
    diagram: diagram ?? undefined,
    steps,
    examples: examples.map((example) => example.text),
    exampleDiagrams: examples.map((example) => example.diagram),
    takeaways: Array.isArray(topic.takeaways) && topic.takeaways.some((takeaway) => typeof takeaway === 'string')
      ? topic.takeaways.filter((takeaway): takeaway is string => typeof takeaway === 'string')
      : [`Understand the central idea of ${requestedTopic} before memorizing details.`],
    quiz,
    related: Array.isArray(topic.related) ? topic.related.filter((item): item is string => typeof item === 'string') : [],
  }
}

const wait = (milliseconds: number) => new Promise((done) => setTimeout(done, milliseconds))

async function askGemini(prompt: string, apiKey: string): Promise<Record<string, unknown>> {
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
          generationConfig: { temperature: 0.3, responseMimeType: 'application/json' },
        }),
      },
    )
    if (response.ok) {
      const result = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }
      const text = result.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('').trim()
      if (!text) throw new Error('Gemini returned an empty result')
      try {
        return JSON.parse(text) as Record<string, unknown>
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

export interface LessonRequest { topic: string; slug: string; level: string; intent: string }

/**
 * Writes one lesson with Gemini and returns it checked and ready to display.
 * `used` lists the main diagrams of this topic's other levels, so each level shows something new.
 */
export async function generateLesson(request: LessonRequest, apiKey: string, used: UsedDiagram[] = []) {
  const prompt = buildLessonPrompt(request, used)
  let generated = await askGemini(prompt, apiKey)
  const diagram = parseDiagram(generated.diagram)
  // The main diagram carries the lesson, so ask once more if it can't be drawn or repeats another level.
  if (!diagram || used.some((item) => item.type === diagram.type)) {
    const second = await askGemini(prompt, apiKey).catch(() => null)
    if (second && parseDiagram(second.diagram)) generated = second
  }

  const missing = [
    ...['title', 'explanation'].filter((field) => !generated[field]),
    ...['steps', 'examples', 'takeaways', 'quiz', 'related'].filter((field) => !Array.isArray(generated[field])),
  ]
  if (missing.length) throw new Error(`Gemini returned an incomplete lesson (missing: ${missing.join(', ')})`)
  return normalizeGeneratedTopic(generated, request.slug, request.topic, request.level, request.intent)
}
