/// <reference types="node" />
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// 개발 서버에서 /api/agent를 배포본과 같은 핸들러로 연결한다. 키는 .env.local에서 서버 쪽에만 읽는다.
function devApi(): Plugin {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, 'GEMINI_')
      Object.assign(process.env, env)

      server.middlewares.use('/api/agent', async (req, res) => {
        const chunks: Buffer[] = []
        for await (const chunk of req) chunks.push(chunk)
        const { default: handler } = await server.ssrLoadModule('/src/agent/handler.ts')
        const response: Response = await handler.fetch(
          new Request('http://localhost/api/agent', {
            method: req.method,
            body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
          }),
        )
        res.statusCode = response.status
        res.setHeader('content-type', response.headers.get('content-type') ?? 'text/plain')
        res.end(await response.text())
      })
    },
  }
}

export default defineConfig({
  // Vercel은 도메인 루트에 배포한다
  base: '/',
  plugins: [react(), devApi()],
})
