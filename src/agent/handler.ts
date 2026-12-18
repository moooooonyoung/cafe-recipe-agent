/// <reference types="node" />
// /api/agent 핸들러의 원본. `npm run build:api`가 이 파일을 api/agent.js 하나로 번들한다.
// (Vercel은 확장자 없는 import를 Node ESM으로 불러오지 못해서 번들이 필요하다.)
// 지금은 배포 확인용 뼈대라서 GET에 상태만 돌려준다(에이전트는 5단계).
import { menus } from '../data/menus'
import { defaultStock } from '../data/stock'
import { menuStatus } from '../logic/status'

export default {
  fetch(request: Request): Response {
    if (request.method !== 'GET') return new Response(null, { status: 405 })

    const makeable = menus.filter((menu) => menuStatus(menu, defaultStock).status !== 'blocked').length
    // 환경변수는 값을 내보내지 않고 등록됐는지만 알려준다
    return Response.json({
      ok: true,
      menus: makeable,
      env: {
        GEMINI_API_KEY: Boolean(process.env.GEMINI_API_KEY),
        GEMINI_MODEL: Boolean(process.env.GEMINI_MODEL),
      },
    })
  },
}
