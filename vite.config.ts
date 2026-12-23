import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'

function inferServerScene(text: string, index: number, title: string) {
  const context = `${title} ${text}`.toLowerCase()
  const objects: string[] = []
  const patterns: Array<[RegExp, string]> = [
    [/\b(quantum|atom|electron|proton|neutron|particle)\b/, 'quantum atom'],
    [/\b(probability|wave|frequency)\b/, 'probability wave'],
    [/\b(binary search|sorted|array|search|comparison)\b/, 'binary search'],
    [/\b(fraction|divide|division|ratio|percentage)\b/, 'fraction'],
    [/\b(calculus|derivative|integral|equation|function|graph)\b/, 'equation'],
    [/\b(photosynthesis|chlorophyll|plant|leaf)\b/, 'photosynthesis'],
    [/\b(sunlight|oxygen|water|carbon)\b/, 'sunlight'],
    [/\b(cell|biology|dna|gene|chromosome)\b/, 'dna'],
    [/\b(chemistry|molecule|chemical|reaction)\b/, 'molecule'],
    [/\b(history|historical|civilization|empire|war)\b/, 'timeline'],
    [/\b(economics|finance|market|investment|revenue)\b/, 'market'],
    [/\b(psychology|memory|emotion|behavior)\b/, 'memory'],
    [/\b(gravity|force|pressure|motion|velocity|acceleration)\b/, 'force'],
    [/\b(aircraft|airplane|jet|engine|turbine|fuel)\b/, 'aircraft engine'],
    [/\b(server|website|internet|dns|router|network)\b/, 'server'],
    [/\b(phone|browser|device|screen)\b/, 'phone'],
    [/\b(data|database|packet|record)\b/, 'data'],
    [/\b(mail|letter|message|email)\b/, 'mail'],
    [/\b(map|route|road|navigation)\b/, 'map'],
    [/\b(package|parcel|box)\b/, 'package'],
    [/\b(school|classroom|student|teacher)\b/, 'school'],
    [/\b(shop|store|customer|purchase)\b/, 'shopping'],
    [/\b(money|coin|bank|price)\b/, 'money'],
    [/\b(health|medical|patient|heart)\b/, 'health'],
    [/\b(car|vehicle|drive)\b/, 'car'],
    [/\b(plane|flight|airport)\b/, 'plane'],
    [/\b(train|rail)\b/, 'train'],
    [/\b(factory|machine|industry)\b/, 'factory'],
    [/\b(plant|leaf|nature|earth)\b/, 'nature'],
    [/\b(sun|star|planet|orbit|space|solar)\b/, 'solar'],
    [/\b(cat|dog|animal)\b/, 'cat'],
    [/\b(code|model|algorithm|machine learning|neural|learning)\b/, 'computer'],
  ]
  for (const [pattern, objectName] of patterns) {
    if (pattern.test(context)) objects.push(objectName)
  }
  if (!objects.length) {
    const words = context
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 3)
      .filter((word) => !['beginner', 'intermediate', 'advanced', 'explanation', 'concept', 'topic', 'scene', 'picture', 'simple'].includes(word))
    objects.push(...[...new Set(words)].slice(0, 6))
  }

  const character = /\b(teacher|instructor)\b/.test(context)
    ? 'teacher'
    : /\b(student|learner|child|pupil)\b/.test(context)
      ? 'student'
      : /\b(customer|buyer|shopper)\b/.test(context)
        ? 'customer'
        : /\b(worker|developer|engineer|maker)\b/.test(context)
          ? 'worker'
          : /\b(person|people|human|user|friend|family|man|woman|she|he)\b/.test(context)
            ? 'person'
            : 'none'

  return {
    caption: text,
    character,
    setting: /\b(school|classroom)\b/.test(context) ? 'school' : /\b(office|workplace)\b/.test(context) ? 'office' : /\b(home|house)\b/.test(context) ? 'home' : /\b(street|road|city)\b/.test(context) ? 'street' : /\b(network|server|computer)\b/.test(context) ? 'network' : 'generic',
    prop: 'none',
    action: /\b(send|route|deliver|move|carry)\b/.test(context) ? 'send' : /\b(compare|difference|versus)\b/.test(context) ? 'compare' : /\b(open|receive|arrive|find)\b/.test(context) ? 'receive' : /\b(look|watch|notice)\b/.test(context) ? 'look' : /\b(think|wonder|realize|understand)\b/.test(context) ? 'think' : 'point',
    camera: index === 0 ? 'wide' : index === 1 ? 'follow' : 'close',
    visual: text,
    objects: [...new Set(objects)],
    palette: index % 3 === 0 ? ['#edf5ee', '#397150', '#dcecdf'] : index % 3 === 1 ? ['#f5f3ff', '#675e9c', '#dedaf2'] : ['#fff3e9', '#a66f52', '#eed7c7'],
  }
}

function createFallbackScenes(text: string, title: string) {
  const beats = text.split(/(?<=[.!?])\s+/).map((beat) => beat.trim()).filter(Boolean)
  return beats.map((beat, index) => inferServerScene(beat, index, title))
}

function normalizeGeneratedTopic(topic: Record<string, unknown>, slug: string, requestedTopic: string, level = 'Beginner', intent = 'overview') {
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

  const animation = topic.animation && typeof topic.animation === 'object'
    ? topic.animation as Record<string, unknown>
    : {}
  const animationKinds = ['process', 'network', 'comparison', 'timeline', 'hierarchy', 'cycle', 'parts', 'cards']
  const nodes = Array.isArray(animation.nodes)
    ? animation.nodes.filter((node): node is Record<string, unknown> => Boolean(node) && typeof node === 'object')
        .map((node) => ({
          label: typeof node.label === 'string' ? node.label : 'Key part',
          ...(typeof node.detail === 'string' ? { detail: node.detail } : {}),
        }))
    : []
  const phases = Array.isArray(animation.phases)
    ? animation.phases.filter((phase): phase is string => typeof phase === 'string')
    : []
  const normalizeScenes = (rawScenes: unknown) => Array.isArray(rawScenes)
    ? rawScenes.filter((scene): scene is Record<string, unknown> => Boolean(scene) && typeof scene === 'object')
        .map((scene) => ({
          caption: typeof scene.caption === 'string' ? scene.caption : '',
          character: typeof scene.character === 'string' ? scene.character : undefined,
          setting: typeof scene.setting === 'string' ? scene.setting : undefined,
          prop: typeof scene.prop === 'string' ? scene.prop : undefined,
          action: typeof scene.action === 'string' ? scene.action : undefined,
          camera: typeof scene.camera === 'string' ? scene.camera : undefined,
          visual: typeof scene.visual === 'string' ? scene.visual : undefined,
          objects: Array.isArray(scene.objects)
            ? scene.objects.filter((object): object is string => typeof object === 'string')
            : undefined,
          palette: Array.isArray(scene.palette)
            ? scene.palette.filter((color): color is string => typeof color === 'string').slice(0, 3)
            : undefined,
        }))
        .filter((scene) => scene.caption)
    : []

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
    explanationScenes: normalizeScenes(topic.explanationScenes).length
      ? normalizeScenes(topic.explanationScenes)
      : createFallbackScenes(typeof topic.explanation === 'string' ? topic.explanation : requestedTopic, typeof topic.title === 'string' ? topic.title : requestedTopic),
    storyScenes: normalizeScenes(topic.storyScenes).length
      ? normalizeScenes(topic.storyScenes)
      : typeof topic.story === 'string'
        ? createFallbackScenes(topic.story, typeof topic.title === 'string' ? topic.title : requestedTopic)
        : [],
    steps,
    examples: Array.isArray(topic.examples) && topic.examples.some((example) => typeof example === 'string')
      ? topic.examples.filter((example): example is string => typeof example === 'string')
      : [`Use ${requestedTopic} as a lens for noticing a familiar real-world situation.`],
    takeaways: Array.isArray(topic.takeaways) && topic.takeaways.some((takeaway) => typeof takeaway === 'string')
      ? topic.takeaways.filter((takeaway): takeaway is string => typeof takeaway === 'string')
      : [`Understand the central idea of ${requestedTopic} before memorizing details.`],
    quiz,
    related: Array.isArray(topic.related) ? topic.related.filter((item): item is string => typeof item === 'string') : [],
    animation: {
      kind: typeof animation.kind === 'string' && animationKinds.includes(animation.kind) ? animation.kind : 'process',
      title: typeof animation.title === 'string' ? animation.title : `${requestedTopic}: follow the idea`,
      nodes,
      phases,
    },
  }
}

function topicApiPlugin(apiKey: string): Plugin {
  const cacheDirectory = resolve(process.cwd(), '.explainly-cache')

  return {
    name: 'explainly-topic-api',
    configureServer(server) {
      server.middlewares.use('/api/topic', async (request, response) => {
        if (request.method !== 'POST') {
          response.statusCode = 405
          response.setHeader('Content-Type', 'application/json')
          response.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        let body = ''
        request.setEncoding('utf8')
        request.on('data', (chunk) => { body += chunk })
        request.on('end', async () => {
          try {
            const { topic, slug, level = 'Beginner', intent = 'overview' } = JSON.parse(body) as {
              topic?: string
              slug?: string
              level?: string
              intent?: string
            }
            if (!topic?.trim() || !slug?.trim()) {
              response.statusCode = 400
              response.setHeader('Content-Type', 'application/json')
              response.end(JSON.stringify({ error: 'A topic and slug are required' }))
              return
            }

            await mkdir(cacheDirectory, { recursive: true })
            const safeLevel = ['Beginner', 'Intermediate', 'Advanced'].includes(level) ? level : 'Beginner'
            const safeIntent = ['overview', 'process', 'reason', 'compare', 'example'].includes(intent) ? intent : 'overview'
            const cacheFile = resolve(cacheDirectory, `v10-${slug.replace(/[^a-z0-9-]/gi, '-')}-${safeLevel.toLowerCase()}-${safeIntent}.json`)
            try {
              const cached = await readFile(cacheFile, 'utf8')
              const cachedTopic = normalizeGeneratedTopic(JSON.parse(cached) as Record<string, unknown>, slug, topic, safeLevel, safeIntent)
              response.setHeader('Content-Type', 'application/json')
              response.end(JSON.stringify(cachedTopic))
              return
            } catch {
              // Cache miss.
            }

            if (!apiKey) {
              response.statusCode = 503
              response.setHeader('Content-Type', 'application/json')
              response.end(JSON.stringify({ error: 'AI_API_KEY is not configured on the server' }))
              return
            }

            const prompt = `Create an approachable learning guide about "${topic.trim()}".
Target learning level: ${safeLevel}.
The learner's stated goal: ${safeIntent}. For "overview", lead with the central idea.
For "process", emphasize sequence and cause-and-effect. For "reason", emphasize purpose and why it matters.
For "compare", organize the explanation around meaningful similarities and differences.
For "example", begin with a concrete scenario and keep the explanation grounded in practical use.
Provide 5-8 practical examples, varied across everyday situations, a classroom scenario, a workplace use,
a surprising or edge case, and (at higher levels) a technical or real-world system. Do not reuse
the same example family or give only four-step diagrams with three nodes.
Write the story as 5-8 short chronological scene beats.
Avoid reducing it to a generic three-card process.
The lesson must include cinematic scene plans named explanationScenes and storyScenes.
Each scene needs caption, character (person, student, teacher, customer, worker, or none),
setting (home, school, office, street, studio, network, or generic),
prop (phone, box, letter, computer, map, data, lightbulb, or none),
action (walk, think, look, open, send, receive, compare, point, or wait),
camera (wide, close, follow, or pan), visual, objects, and palette. If the text mentions a human, character must not be none.
The scene caption must use the exact narrated event and must show the person or object being described.
The visual field must describe one exact, literal shot (for example "a student opens a laptop",
"satellite packets move across a server", or "Earth orbiting the Sun").
objects must list every clearly visible subject or prop named by that scene. Do not reuse
generic human/brain/lightbulb visuals when the text discusses a specific object or system.
palette must contain three CSS hex colors that match the scene's mood and subject.
Objects must include every subject and prop needed to show the complete situation. Do not limit
each scene to 2-3 objects; if the text describes a room, people, equipment, documents, or several
connected systems, show them together in the same frame when composition allows.
explanationScenes must cover the exact explanation in chronological or causal visual beats.
Return JSON only with: slug, title, category, description, readingTime, color,
icon, visualization, explanation, intermediate, advanced, story, steps,
examples, takeaways, quiz, related, explanationScenes, storyScenes, and animation.
The slug must be "${slug}".
Visualization must be one of: http, tcpip, neural, binary, solar, tokenization, pcf, spfx, generic.
Animation kind must be one of: process, network, comparison, timeline, hierarchy, cycle, parts, cards.
Animation must contain kind, title, nodes, and phases. Nodes contain label and optional detail.
Each phases item must be a short, concept-specific description of how the idea works.
Choose cycle only for recurring systems, timeline for chronological change, network for relationships,
comparison for alternatives, hierarchy for parent-child structure, parts for components,
cards for categories or examples, and process for sequential transformation.
Do not choose cycle or process merely because an animation has steps.
Act as a patient teacher. Start with a concrete human story or familiar situation,
then explain the central idea and move into precise but approachable details.
Use a different opening hook for this topic; do not start with "Imagine" or "Think of"
when another structure would be more natural. Do not repeat the same sentence or
explanation across the explanation, story, examples, and takeaways.
Do not repeat the same generic process animation for unrelated topics. Use accurate information.
Do not invent facts, citations, equations, or quotations.`

            const geminiResponse = await fetch(
              'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'x-goog-api-key': apiKey,
                },
                body: JSON.stringify({
                  systemInstruction: {
                    parts: [{ text: 'You are a precise educational content generator. Return valid JSON only. Never include markdown fences or commentary.' }],
                  },
                  contents: [{ role: 'user', parts: [{ text: prompt }] }],
                  generationConfig: {
                    temperature: 0.3,
                    responseMimeType: 'application/json',
                  },
                }),
              },
            )

            if (!geminiResponse.ok) {
              const detail = await geminiResponse.text()
              response.statusCode = 502
              response.setHeader('Content-Type', 'application/json')
              response.end(JSON.stringify({ error: 'Gemini generation failed', detail }))
              return
            }

            const result = await geminiResponse.json() as {
              candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
            }
            const text = result.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('').trim()
            if (!text) throw new Error('Gemini returned an empty result')

            const generated = JSON.parse(text) as Record<string, unknown>
            const requiredArrays = ['steps', 'examples', 'takeaways', 'quiz', 'related'] as const
            const missingFields = [
              ...(!generated.title ? ['title'] : []),
              ...(!generated.explanation ? ['explanation'] : []),
              ...(!generated.animation || typeof generated.animation !== 'object' ? ['animation'] : []),
              ...requiredArrays.filter((field) => !Array.isArray(generated[field])).map((field) => field),
            ]
            if (missingFields.length) {
              throw new Error(`Gemini returned an incomplete topic structure (missing: ${missingFields.join(', ')})`)
            }

            const topicResult = JSON.stringify(normalizeGeneratedTopic(generated, slug, topic.trim(), safeLevel, safeIntent))

            await writeFile(cacheFile, topicResult, 'utf8')
            response.setHeader('Content-Type', 'application/json')
            response.end(topicResult)
          } catch (error) {
            response.statusCode = 500
            response.setHeader('Content-Type', 'application/json')
            response.end(JSON.stringify({
              error: error instanceof Error ? error.message : 'Topic generation failed',
            }))
          }
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), topicApiPlugin(env.AI_API_KEY ?? '')],
  }
})
