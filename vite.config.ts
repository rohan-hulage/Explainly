import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { createTopicApi } from './server/topicApi.ts'

/** Serves the same lesson API in development that server/index.ts serves in production. */
function topicApiPlugin(apiKey: string): Plugin {
  return {
    name: 'explainly-topic-api',
    configureServer(server) {
      server.middlewares.use('/api/topic', createTopicApi({ apiKey, cacheDirectory: resolve(process.cwd(), '.explainly-cache') }))
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), topicApiPlugin(env.AI_API_KEY ?? '')],
  }
})
