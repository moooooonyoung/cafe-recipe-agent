/// <reference types="node" />
// Vercel 서버리스 함수. 지금은 배포 확인용 뼈대라서 GET에 상태만 돌려준다(에이전트는 5단계).
// 규칙 로직(src/logic)을 import해 두어, 배포한 서버에서도 불러올 수 있는지 함께 확인한다.
import { menus } from '../src/data/menus'
import { defaultStock } from '../src/data/stock'
import { menuStatus } from '../src/logic/status'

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
