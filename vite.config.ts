import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'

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
            const { topic, slug } = JSON.parse(body) as { topic?: string; slug?: string }
            if (!topic?.trim() || !slug?.trim()) {
              response.statusCode = 400
              response.setHeader('Content-Type', 'application/json')
              response.end(JSON.stringify({ error: 'A topic and slug are required' }))
              return
            }

            await mkdir(cacheDirectory, { recursive: true })
            const cacheFile = resolve(cacheDirectory, `${slug.replace(/[^a-z0-9-]/gi, '-')}.json`)
            try {
              const cached = await readFile(cacheFile, 'utf8')
              response.setHeader('Content-Type', 'application/json')
              response.end(cached)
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

            const prompt = `Create a beginner-friendly learning guide about "${topic.trim()}".
Return JSON only with: slug, title, category, description, readingTime, color,
icon, visualization, explanation, intermediate, advanced, analogy, steps,
examples, takeaways, quiz, related, and animation.
The slug must be "${slug}".
Visualization must be one of: http, tcpip, neural, binary, solar, tokenization, pcf, spfx, generic.
Animation kind must be one of: process, network, comparison, timeline, hierarchy, cycle, parts, cards.
Animation must contain kind, title, nodes, and phases. Nodes contain label and optional detail.
Each phases item must be a short, concept-specific description of how the idea works.
Do not repeat the same generic process animation for unrelated topics. Use only accurate information.`

            const geminiResponse = await fetch(
              'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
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
            if (
              typeof generated.title !== 'string'
              || typeof generated.explanation !== 'string'
              || !Array.isArray(generated.steps)
              || !Array.isArray(generated.examples)
              || !Array.isArray(generated.takeaways)
              || !Array.isArray(generated.quiz)
              || !Array.isArray(generated.related)
              || typeof generated.animation !== 'object'
              || generated.animation === null
            ) {
              throw new Error('Gemini returned an incomplete topic structure')
            }

            const topicResult = JSON.stringify({
              slug,
              title: generated.title,
              category: generated.category ?? 'Explore',
              description: generated.description ?? `A clear introduction to ${topic.trim()}.`,
              readingTime: typeof generated.readingTime === 'number' ? generated.readingTime : 5,
              color: generated.color ?? 'mint',
              icon: generated.icon ?? 'sparkles',
              visualization: generated.visualization ?? 'generic',
              explanation: generated.explanation,
              intermediate: generated.intermediate,
              advanced: generated.advanced,
              analogy: generated.analogy ?? 'The idea becomes easier to understand when you compare it with a familiar system.',
              steps: generated.steps,
              examples: generated.examples,
              takeaways: generated.takeaways,
              quiz: generated.quiz,
              related: generated.related,
              animation: generated.animation,
            })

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
