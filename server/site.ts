import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, join, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

/** Serves the built app. Files are loaded once at startup, so only files from the build can be requested. */
export function createSite(directory: string) {
  const files = new Map(readdirSync(directory, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => {
    const path = join(entry.parentPath, entry.name)
    const body = readFileSync(path)
    const type = TYPES[extname(path)] ?? 'application/octet-stream'
    return [`/${relative(directory, path).split(sep).join('/')}`, {
      body,
      type,
      gzip: /text|json|svg/.test(type) ? gzipSync(body) : null,
      etag: `"${createHash('sha256').update(body).digest('base64url').slice(0, 20)}"`,
    }]
  }))
  const home = files.get('/index.html')
  if (!home) throw new Error(`No index.html in ${directory}. Run "npm run build" first.`)

  return function serve(request: IncomingMessage, response: ServerResponse, path: string) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }
    // Page links like /learn/gravity belong to the app. A missing file should still be a 404.
    const file = files.get(path) ?? (extname(path) ? undefined : home)
    if (!file) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found')
      return
    }
    const zipped = file.gzip && /\bgzip\b/.test(String(request.headers['accept-encoding'] ?? ''))
    const headers = {
      'Content-Type': file.type,
      // Built assets have a unique name per version, so browsers can keep them.
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      ETag: file.etag,
      Vary: 'Accept-Encoding',
    }
    if (request.headers['if-none-match'] === file.etag) {
      response.writeHead(304, headers).end()
      return
    }
    const body = zipped && file.gzip ? file.gzip : file.body
    response.writeHead(200, { ...headers, 'Content-Length': body.length, ...(zipped ? { 'Content-Encoding': 'gzip' } : {}) })
    response.end(request.method === 'HEAD' ? undefined : body)
  }
}
