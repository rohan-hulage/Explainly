import { searchTopics } from '../data/searchTopics'
import { topics } from '../data/topics'
import type { Difficulty, LearningTopic } from '../types/learning'
import { toSlug } from './slug'

/** Searches that open a built-in lesson. The first match wins. */
const builtInSearches: [RegExp, string][] = [
  [/internet|website|http|dns/, 'how-the-internet-works'],
  [/machine learning|neural network|artificial intelligence/, 'machine-learning'],
  [/binary search/, 'binary-search'],
  [/solar system|planets/, 'solar-system'],
  [/tcp.?ip|internet protocol suite|network layers/, 'tcp-ip-model'],
  [/power apps|power ?platform|pcf|component framework|custom control/, 'what-is-pcf-in-power-platform'],
  [/spfx|sharepoint (framework|extension|web part)/, 'what-is-spfx'],
  [/token|bpe|subword/, 'what-is-tokenization-in-llm'],
]

function readSaved(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as LearningTopic | null
  } catch {
    return null
  }
}

function save(key: string, topic: LearningTopic) {
  try {
    localStorage.setItem(key, JSON.stringify(topic))
  } catch {
    // Storage can be unavailable or full. The lesson still opens.
  }
}

/** Finds a lesson: built in, already saved in this browser, or written by the server. */
export async function getLearningTopic(input: string, level: Difficulty, intent: string): Promise<LearningTopic> {
  const slug = toSlug(input)
  if (!slug) throw new Error('Enter a topic to start learning.')

  const text = input.trim().toLowerCase()
  const builtInSlug = builtInSearches.find(([pattern]) => pattern.test(text))?.[1]
  const builtIn = [...topics, ...searchTopics].find((topic) => topic.slug === builtInSlug)
  if (builtIn) return builtIn

  const key = `explainly-topic-v9:${slug}:${level.toLowerCase()}:${intent}`
  const saved = readSaved(key)
  if (saved) return saved

  const response = await fetch('/api/topic', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: input.trim(), level, intent }),
  })
  if (!response.ok) {
    const result = await response.json().catch(() => null) as { error?: string } | null
    throw new Error(result?.error || `We could not load this lesson (${response.status}).`)
  }
  const topic = await response.json() as LearningTopic
  save(key, topic)
  return topic
}
