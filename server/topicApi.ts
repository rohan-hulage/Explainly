import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import type { Diagram } from '../src/lib/diagrams.ts'
import { toSlug } from '../src/lib/slug.ts'
import type { UsedDiagram } from '../src/services/ai/prompts.ts'
import { HttpError } from './httpError.ts'
import { generateLesson, type LessonRequest } from './lessons.ts'
import { createLimiter, type LimitOptions } from './limits.ts'

/** Raise this when the lesson format changes, so older saved lessons are created again. */
const CACHE_VERSION = 'v12'
const MAX_BODY_BYTES = 4096
const MAX_TOPIC_LENGTH = 120
const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
const INTENTS = ['overview', 'process', 'reason', 'compare', 'example']

export interface TopicApiOptions {
  apiKey: string
  cacheDirectory: string
  /** Leave out for no limits, as in development. */
  limits?: LimitOptions
  /** Header in which the host's proxy puts the visitor's address. Leave out when visitors connect directly. */
  clientIpHeader?: string
}

function send(response: ServerResponse, status: number, body: string, headers: Record<string, string> = {}) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers })
  response.end(body)
}

async function readBody(request: IncomingMessage) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'That request is too long.')
    chunks.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown
  } catch {
    throw new HttpError(400, 'That request could not be read.')
  }
}

function parseRequest(body: unknown): LessonRequest {
  const { topic, level, intent } = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
  const slug = typeof topic === 'string' ? toSlug(topic) : ''
  if (!slug) throw new HttpError(400, 'Enter a topic to start learning.')
  if (slug.length > MAX_TOPIC_LENGTH) throw new HttpError(400, 'Please use a shorter topic.')
  return {
    slug,
    // Saved lessons are shared by slug. Prompting with the slug's own words means nobody can
    // hide extra instructions in a topic and change what everyone else sees.
    topic: slug.split(/-+/).join(' '),
    level: LEVELS.find((item) => item === level) ?? 'Beginner',
    intent: INTENTS.find((item) => item === intent) ?? 'overview',
  }
}

export function createTopicApi({ apiKey, cacheDirectory, limits, clientIpHeader }: TopicApiOptions) {
  const claim = limits ? createLimiter(limits) : () => {}
  const inProgress = new Map<string, Promise<string>>()

  function visitorOf(request: IncomingMessage) {
    // In a list such as X-Forwarded-For, the last address is the one the nearest proxy added.
    // Earlier ones can be made up by the visitor.
    const forwarded = clientIpHeader ? String(request.headers[clientIpHeader.toLowerCase()] ?? '').split(',').at(-1)?.trim() : ''
    return forwarded || request.socket.remoteAddress || 'unknown'
  }

  const fileFor = (lesson: LessonRequest) => join(cacheDirectory, `${CACHE_VERSION}-${lesson.slug}-${lesson.level.toLowerCase()}-${lesson.intent}.json`)

  /** The main diagrams this topic's other levels already use. */
  async function diagramsInOtherLevels(lesson: LessonRequest): Promise<UsedDiagram[]> {
    const found = await Promise.all(LEVELS.filter((level) => level !== lesson.level).map(async (level) => {
      try {
        const { diagram } = JSON.parse(await readFile(fileFor({ ...lesson, level }), 'utf8')) as { diagram?: Diagram }
        return diagram ? [{ level, type: diagram.type, beats: diagram.beats.map((beat) => beat.text) }] : []
      } catch {
        return [] // That level hasn't been written yet.
      }
    }))
    return found.flat()
  }

  async function create(lesson: LessonRequest, file: string) {
    const result = JSON.stringify(await generateLesson(lesson, apiKey, await diagramsInOtherLevels(lesson)))
    try {
      await mkdir(cacheDirectory, { recursive: true })
      // Write then rename, so a crash never leaves half a lesson behind.
      const temporary = `${file}.${randomUUID()}.tmp`
      await writeFile(temporary, result, 'utf8')
      await rename(temporary, file)
    } catch (error) {
      console.error('Could not save a lesson:', error)
    }
    return result
  }

  async function getLesson(request: IncomingMessage) {
    const lesson = parseRequest(await readBody(request))
    const file = fileFor(lesson)
    try {
      const saved = await readFile(file, 'utf8')
      JSON.parse(saved)
      return saved
    } catch {
      // Not saved yet, or damaged.
    }

    // People asking for the same new lesson at once share one Gemini request.
    const running = inProgress.get(file)
    if (running) return running
    if (!apiKey) throw new HttpError(503, 'New lessons aren’t available right now.')
    claim(visitorOf(request))
    const created = create(lesson, file).finally(() => inProgress.delete(file))
    inProgress.set(file, created)
    return created
  }

  return async function handleTopic(request: IncomingMessage, response: ServerResponse) {
    try {
      if (request.method !== 'POST') return send(response, 405, JSON.stringify({ error: 'Method not allowed' }), { Allow: 'POST' })
      // Requiring JSON also stops other websites from posting here through a visitor's browser.
      if (!request.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'Send the request as JSON.')
      send(response, 200, await getLesson(request))
    } catch (error) {
      const known = error instanceof HttpError ? error : null
      if (!known) console.error('Lesson request failed:', error)
      const headers: Record<string, string> = {}
      if (known?.retryAfter) headers['Retry-After'] = String(known.retryAfter)
      if (known?.status === 413) headers.Connection = 'close'
      send(response, known?.status ?? 500, JSON.stringify({ error: known?.message ?? 'We could not create this lesson. Please try again.' }), headers)
    }
  }
}
