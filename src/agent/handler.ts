// /api/agent 핸들러의 원본(HTTP만). `npm run build:api`가 이 파일을 server-build/agent.js 하나로 번들하고,
// api/agent.mjs가 그것을 불러온다. (Vercel의 Node ESM은 확장자 없는 import를 불러오지 못해서 번들이 필요하다.)
// GET: 배포 확인용 상태. POST {text, stock, hasOrder}: 주문 해석.
import { parseStock } from '../logic/stockStorage'
import { createGemini, geminiEnv } from './gemini'
import { runAgent, type Generate } from './loop'
import { withRetry } from './retry'

export const MAX_TEXT_LENGTH = 200

export function createHandler(makeGenerate: () => Generate) {
  return {
    async fetch(request: Request): Promise<Response> {
      if (request.method === 'GET') {
        // 환경변수는 값을 내보내지 않고 등록됐는지만 알려준다
        const { apiKey, model } = geminiEnv()
        return Response.json({ ok: true, env: { GEMINI_API_KEY: Boolean(apiKey), GEMINI_MODEL: Boolean(model) } })
      }
      if (request.method !== 'POST') return new Response(null, { status: 405 })

      let body: { text?: unknown; stock?: unknown; hasOrder?: unknown }
      try {
        body = (await request.json()) ?? {}
      } catch {
        return Response.json({ error: 'bad_request' }, { status: 400 })
      }
      const text = typeof body.text === 'string' ? body.text.trim() : ''
      if (text === '' || text.length > MAX_TEXT_LENGTH) {
        return Response.json({ error: 'bad_request' }, { status: 400 })
      }

      try {
        const input = { text, stock: parseStock(body.stock), hasOrder: body.hasOrder === true }
        return Response.json(await runAgent(input, withRetry(makeGenerate())))
      } catch (error) {
        // 자세한 원인은 서버 로그에만 남긴다
        console.error(error instanceof Error ? error.message : error)
        return Response.json({ error: 'agent_failed' }, { status: 502 })
      }
    },
  }
}

export default createHandler(createGemini)
