import assert from 'node:assert/strict'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'
import { parseDiagram } from '../src/lib/diagrams.ts'
import { HttpError } from './httpError.ts'
import { createLimiter } from './limits.ts'
import { problemIn } from './review.ts'
import { createTopicApi, type TopicApiOptions } from './topicApi.ts'

const realFetch = globalThis.fetch
const diagram = { type: 'cycle', items: ['Rise', 'Cool', 'Fall'], beats: [{ text: 'Vapour rises.', focus: [0] }] }
const lesson = { title: 'Rain', explanation: 'Water falls.', diagram, steps: ['One'], examples: [{ text: 'A foggy mirror', diagram }], takeaways: ['T'], quiz: [], related: [] }
const graph = { type: 'graph', xLabel: 'Height', yLabel: 'Heat', points: [{ x: 0, y: 90 }, { x: 50, y: 40 }, { x: 100, y: 5 }], beats: [{ text: 'It cools.', focus: [0] }] }
const redrawn = (...diagrams: unknown[]) => ({ diagrams: diagrams.map((diagram, index) => ({ index, text: `Redrawn ${index}`, diagram })) })

let cacheDirectory = ''
let prompts: string[] = []
let reviews: unknown[] = []
let reviewCalls = 0
let gemini: () => Response | Promise<Response>
let stop = async () => {}

const answer = (content: unknown) => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(content) }] } }] })

beforeEach(async () => {
  cacheDirectory = await mkdtemp(join(tmpdir(), 'explainly-test-'))
  prompts = []
  reviews = []
  reviewCalls = 0
  gemini = () => answer(lesson)
  // Stands in for Gemini, so tests never use the network or the real key.
  globalThis.fetch = async (input, init) => {
    if (!String(input).startsWith('https://generativelanguage.googleapis.com/')) return realFetch(input, init)
    if (String(init?.body).includes('careful fact-checker')) {
      const next = reviews[reviewCalls++] ?? { reviews: [] }
      return next instanceof Response ? next : answer(next)
    }
    prompts.push(String(init?.body))
    return gemini()
  }
})

afterEach(async () => {
  await stop()
  stop = async () => {}
  globalThis.fetch = realFetch
  await rm(cacheDirectory, { recursive: true, force: true })
})

async function start(options: Partial<TopicApiOptions> = {}) {
  const server = createServer(createTopicApi({ apiKey: 'test-key', cacheDirectory, ...options }))
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  stop = () => new Promise((done) => { server.close(() => done()); server.closeAllConnections() })
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  return (body: unknown, headers: Record<string, string> = {}) => realFetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) })
}

test('creates a lesson once, then serves the saved copy', async () => {
  const post = await start()
  const first = await post({ topic: 'how does rain form' })
  assert.equal(first.status, 200)
  const body = await first.json() as { slug: string; diagram: { type: string }; examples: string[] }
  assert.equal(body.slug, 'how-does-rain-form')
  assert.equal(body.diagram.type, 'cycle')
  assert.deepEqual(body.examples, ['A foggy mirror'])
  assert.deepEqual(await (await post({ topic: 'How does rain form?' })).json(), body)
  assert.equal(prompts.length, 1)
  assert.deepEqual(await readdir(cacheDirectory), ['v15-how-does-rain-form-beginner-overview.json'])
})

test('shares one Gemini request between people asking at the same time', async () => {
  gemini = async () => { await new Promise((done) => setTimeout(done, 50)); return answer(lesson) }
  const post = await start({ limits: { perVisitor: 1, windowMs: 60_000, perDay: 1 } })
  const replies = await Promise.all([1, 2, 3].map(() => post({ topic: 'rain' })))
  assert.deepEqual(replies.map((reply) => reply.status), [200, 200, 200])
  assert.equal(prompts.length, 1)
})

test('limits new lessons per visitor but not saved ones', async () => {
  const post = await start({ limits: { perVisitor: 1, windowMs: 60_000, perDay: 100 } })
  assert.equal((await post({ topic: 'rain' })).status, 200)
  const blocked = await post({ topic: 'snow' })
  assert.equal(blocked.status, 429)
  assert.ok(Number(blocked.headers.get('retry-after')) > 0)
  assert.equal((await post({ topic: 'rain' })).status, 200)
})

test('uses only the address added by our own proxy', async () => {
  const post = await start({ clientIpHeader: 'X-Forwarded-For', limits: { perVisitor: 1, windowMs: 60_000, perDay: 100 } })
  assert.equal((await post({ topic: 'rain' }, { 'X-Forwarded-For': '1.1.1.1, 9.9.9.9' })).status, 200)
  assert.equal((await post({ topic: 'snow' }, { 'X-Forwarded-For': '2.2.2.2, 9.9.9.9' })).status, 429)
  assert.equal((await post({ topic: 'snow' }, { 'X-Forwarded-For': '8.8.8.8' })).status, 200)
})

test('reads the visitor from a single-address header, whatever X-Forwarded-For says', async () => {
  const post = await start({ clientIpHeader: 'cf-connecting-ip', limits: { perVisitor: 1, windowMs: 60_000, perDay: 100 } })
  assert.equal((await post({ topic: 'rain' }, { 'CF-Connecting-IP': '9.9.9.9', 'X-Forwarded-For': '1.1.1.1' })).status, 200)
  assert.equal((await post({ topic: 'snow' }, { 'CF-Connecting-IP': '9.9.9.9', 'X-Forwarded-For': '2.2.2.2' })).status, 429)
  assert.equal((await post({ topic: 'snow' }, { 'CF-Connecting-IP': '8.8.8.8', 'X-Forwarded-For': '1.1.1.1' })).status, 200)
})

test('ignores forwarded addresses unless a proxy is trusted', async () => {
  const post = await start({ limits: { perVisitor: 1, windowMs: 60_000, perDay: 100 } })
  assert.equal((await post({ topic: 'rain' }, { 'X-Forwarded-For': '1.1.1.1' })).status, 200)
  assert.equal((await post({ topic: 'snow' }, { 'X-Forwarded-For': '2.2.2.2' })).status, 429)
})

test('the daily limit covers everyone and resets after a day', () => {
  let time = 1000
  const claim = createLimiter({ perVisitor: 5, windowMs: 1000, perDay: 2 }, () => time)
  claim('a')
  claim('b')
  assert.throws(() => claim('c'), (error) => error instanceof HttpError && error.status === 429)
  time += 24 * 60 * 60 * 1000
  claim('c')
})

test('keeps hidden instructions and file paths out of prompts and saved files', async () => {
  const post = await start()
  const reply = await post({ topic: '../../rain "说谎" <b>', slug: '../../../evil', level: 'Expert', intent: '../x' })
  assert.equal(reply.status, 200)
  assert.ok(prompts[0].includes('learning guide about \\"rain b\\"'))
  assert.ok(!prompts[0].includes('说谎'))
  assert.deepEqual(await readdir(cacheDirectory), ['v15-rain--b-beginner-overview.json'])
})

test('rejects bad requests without calling Gemini', async () => {
  const post = await start()
  assert.equal((await post('not json')).status, 400)
  assert.equal((await post('null')).status, 400)
  assert.equal((await post({ topic: '???' })).status, 400)
  assert.equal((await post({ topic: 'a'.repeat(121) })).status, 400)
  assert.equal((await post({ topic: 'a'.repeat(5000) })).status, 413)
  assert.equal((await post({ topic: 'rain' }, { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal(prompts.length, 0)
})

test('hides internal details when Gemini fails, and does not save the failure', async () => {
  gemini = () => new Response('secret detail', { status: 400 })
  const post = await start()
  const reply = await post({ topic: 'rain' })
  assert.equal(reply.status, 502)
  assert.ok(!(await reply.text()).includes('secret'))
  gemini = () => answer({ title: 'Only a title', diagram })
  assert.equal((await post({ topic: 'rain' })).status, 500)
  gemini = () => answer(lesson)
  assert.equal((await post({ topic: 'rain' })).status, 200)
})

test('retries when Gemini is briefly overloaded', async () => {
  let calls = 0
  gemini = () => (++calls === 1 ? new Response('busy', { status: 503 }) : answer(lesson))
  const post = await start()
  assert.equal((await post({ topic: 'rain' })).status, 200)
  assert.equal(calls, 2)
})

test('waits as long as Gemini asks when the minute limit is reached', async () => {
  let calls = 0
  gemini = () => (++calls === 1 ? Response.json({ error: { details: [{ retryDelay: '0s' }] } }, { status: 429 }) : answer(lesson))
  const post = await start()
  assert.equal((await post({ topic: 'rain' })).status, 200)
  assert.equal(calls, 2)
  gemini = () => { calls += 1; return Response.json({ error: { details: [{ retryDelay: '3600s' }] } }, { status: 429 }) }
  assert.equal((await post({ topic: 'snow' })).status, 503)
  assert.equal(calls, 3)
})

test('gives each level a different diagram', async () => {
  const post = await start()
  await post({ topic: 'rain' })
  // The first reply repeats the Beginner diagram, so the server should ask again.
  gemini = () => answer(prompts.length === 2 ? lesson : redrawn(graph))
  const advanced = await (await post({ topic: 'rain', level: 'Advanced' })).json() as { diagram: { type: string } }
  assert.equal(advanced.diagram.type, 'graph')
  assert.equal(prompts.length, 3)
  assert.ok(prompts[1].includes('- Beginner: cycle (Vapour rises.)'))
  assert.ok(!prompts[0].includes('already taken'))
})

type Saved = { diagram?: { type: string }; examples: string[]; exampleDiagrams: unknown[] }
const falseMain = { reviews: [{ diagram: 0, conflict: 'Rain does not rise.', verdict: 'false' }] }

test('redraws a main diagram that fails the fact check', async () => {
  reviews = [falseMain]
  gemini = () => answer(prompts.length === 1 ? lesson : redrawn(graph))
  const body = await (await (await start())({ topic: 'rain' })).json() as Saved
  assert.equal(body.diagram?.type, 'graph')
  assert.ok(prompts[1].includes('Rain does not rise.'))
  assert.equal(reviewCalls, 2)
})

test('leaves the main diagram out if it is false twice', async () => {
  reviews = [falseMain, falseMain]
  gemini = () => answer(prompts.length === 1 ? lesson : redrawn(graph))
  const reply = await (await start())({ topic: 'rain' })
  assert.equal(reply.status, 200)
  assert.equal((await reply.json() as Saved).diagram, undefined)
  assert.equal(prompts.length, 2)
})

test('redraws every example that has a missing or false diagram', async () => {
  reviews = [[{ diagram: 1, conflict: 'Hills differ.', verdict: 'false' }]]
  gemini = () => answer(prompts.length === 1
    ? { ...lesson, examples: [{ text: 'A hill', diagram: graph }, { text: 'A mirror', diagram }, { text: 'A kettle', diagram: null }, 'A lake'] }
    : redrawn(graph, graph, graph))
  const body = await (await (await start())({ topic: 'rain' })).json() as Saved
  assert.deepEqual(body.examples, ['Redrawn 0', 'A mirror', 'Redrawn 1', 'Redrawn 2'])
  assert.ok(body.exampleDiagrams.every(Boolean))
  assert.equal(body.diagram?.type, 'cycle')
  assert.ok(prompts[1].includes('Hills differ.'))
  assert.equal(prompts.length, 2)
})

test('rejects weak diagrams, but only by the questions meant for their type', () => {
  const bars = parseDiagram({ type: 'bars', exact: true, unit: 'percent', bars: [{ label: 'Spam', value: 90 }, { label: 'Inbox', value: 10 }], beats: [{ text: 'Spam.', focus: [0] }] })!
  const forces = parseDiagram({ type: 'forces', object: 'Price', arrows: [{ label: 'Demand', direction: 'up' }], beats: [{ text: 'Up.', focus: [0] }] })!
  const cycle = parseDiagram(diagram)!
  const odd = { verdict: 'true', numbers: 'invented', object: 'abstract', teaches: 'how' }
  assert.match(problemIn(odd, bars) ?? '', /made up/)
  assert.match(problemIn(odd, forces) ?? '', /physical/)
  assert.equal(problemIn(odd, cycle), null)
  assert.match(problemIn({ ...odd, teaches: 'nothing' }, cycle) ?? '', /weak/)
  assert.match(problemIn({ verdict: false }, cycle) ?? '', /false/)
  assert.equal(problemIn({}, cycle), null)
})

test('leaves out an example that still has no diagram, but never all of them', async () => {
  gemini = () => answer(prompts.length % 2 ? { ...lesson, examples: [{ text: 'A mirror', diagram }, 'A lake'] } : { diagrams: [] })
  const post = await start()
  assert.deepEqual((await (await post({ topic: 'rain' })).json() as Saved).examples, ['A mirror'])
  gemini = () => answer(prompts.length % 2 ? { ...lesson, examples: ['A lake'] } : { diagrams: [] })
  assert.deepEqual((await (await post({ topic: 'snow' })).json() as Saved).examples, ['A lake'])
})

test('keeps the lesson when redrawing fails', async () => {
  gemini = () => (prompts.length === 1 ? answer({ ...lesson, examples: ['A lake', { text: 'A mirror', diagram }] }) : new Response('quota', { status: 429 }))
  const reply = await (await start())({ topic: 'rain' })
  assert.equal(reply.status, 200)
  assert.deepEqual((await reply.json() as Saved).examples, ['A mirror'])
})

test('keeps the lesson when the fact check is unavailable', async () => {
  reviews = [new Response('quota', { status: 429 })]
  const reply = await (await start())({ topic: 'rain' })
  assert.equal(reply.status, 200)
  assert.equal((await reply.json() as Saved).diagram?.type, 'cycle')
})

test('asks again when the reply is not valid JSON', async () => {
  gemini = () => (prompts.length === 1 ? Response.json({ candidates: [{ content: { parts: [{ text: '{"title":"\\alpha"}' }] } }] }) : answer(lesson))
  const post = await start()
  assert.equal((await post({ topic: 'rain' })).status, 200)
  assert.equal(prompts.length, 2)
})

test('explains when no API key is set', async () => {
  const post = await start({ apiKey: '' })
  assert.equal((await post({ topic: 'rain' })).status, 503)
})

test('does not draw one word simply becoming another', () => {
  const transform = (...parts: string[][]) => parseDiagram({ type: 'transform', stages: parts.map((part, index) => ({ label: `Stage ${index}`, parts: part })), beats: [{ text: 'It changes.', focus: [0] }] })
  assert.equal(transform(['Dry'], ['Wet']), null)
  assert.equal(transform(['The cat'], ['The', 'cat'])?.type, 'transform')
  assert.equal(transform(['Ice'], ['Water'], ['Steam'])?.type, 'transform')
})

test('stretches graphs drawn in real units to fill the space', () => {
  const coordinates = (points: number[][]) => {
    const parsed = parseDiagram({ ...graph, points: points.map(([x, y]) => ({ x, y })) })
    return parsed?.type === 'graph' ? parsed.points.map(({ x, y }) => [x, y]) : null
  }
  assert.deepEqual(coordinates([[0, 2], [6, 8], [12, 2]]), [[0, 22.5], [50, 90], [100, 22.5]])
  assert.deepEqual(coordinates([[1900, 200], [1950, 400], [2000, 800]]), [[0, 22.5], [50, 45], [100, 90]])
  assert.deepEqual(coordinates([[0, 10], [50, 40], [100, 90]]), [[0, 10], [50, 40], [100, 90]])
})

test('never draws the Sun circling the Earth', () => {
  const orbit = (center: string, bodies: string[]) => parseDiagram({ type: 'orbit', center, bodies, beats: [{ text: 'It circles.', focus: [0] }] })
  assert.equal(orbit('Earth', ['Moon', 'Sun']), null)
  assert.equal(orbit('Sun', ['Earth'])?.type, 'orbit')
  assert.equal(orbit('Milky Way', ['Sun'])?.type, 'orbit')
})
