import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { createSite } from './site.ts'
import { createTopicApi } from './topicApi.ts'

const root = resolve(import.meta.dirname, '..')

function setting(name: string, fallback: number) {
  const raw = process.env[name]
  if (!raw) return fallback
  const value = Number(raw)
  if (!Number.isInteger(value) || value < 0) throw new Error(`${name} must be a whole number, not "${raw}".`)
  return value
}

const port = setting('PORT', 3000)
const host = process.env.HOST || '0.0.0.0'
const apiKey = process.env.AI_API_KEY ?? ''
const site = createSite(resolve(root, 'dist'))
const topicApi = createTopicApi({
  apiKey,
  cacheDirectory: resolve(root, process.env.CACHE_DIR || '.explainly-cache'),
  clientIpHeader: process.env.CLIENT_IP_HEADER || undefined,
  limits: {
    perVisitor: setting('LESSONS_PER_VISITOR', 10),
    windowMs: 10 * 60 * 1000,
    perDay: setting('LESSONS_PER_DAY', 300),
  },
})

const securityHeaders = {
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
}

const server = createServer((request, response) => {
  for (const [name, value] of Object.entries(securityHeaders)) response.setHeader(name, value)
  const path = (request.url ?? '/').split('?')[0]
  if (path === '/api/topic') void topicApi(request, response)
  else if (path === '/api/health') response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}')
  else if (path.startsWith('/api/')) response.writeHead(404, { 'Content-Type': 'application/json' }).end('{"error":"Not found"}')
  else site(request, response, path)
})

server.listen(port, host, () => {
  console.log(`Explainly is running on http://localhost:${port}`)
  if (!apiKey) console.warn('AI_API_KEY is not set, so only built-in and saved lessons will work.')
})

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(signal, () => {
    // Let lessons that are being written finish, but don't hold up a deploy for long.
    server.close(() => process.exit(0))
    setTimeout(() => process.exit(0), 20_000).unref()
  })
}
