// api/ 안의 파일은 Vercel이 모두 함수로 만들기 때문에 테스트는 여기에 둔다
import { describe, expect, it } from 'vitest'
import handler from '../../api/agent'

describe('/api/agent 뼈대', () => {
  it('GET이면 환경변수 값은 빼고 상태만 돌려준다', async () => {
    const response = handler.fetch(new Request('http://localhost/api/agent'))
    const body = await response.json()

    expect(body.ok).toBe(true)
    expect(body.menus).toBe(11)
    expect(Object.values(body.env).every((v) => typeof v === 'boolean')).toBe(true)
  })

  it('GET이 아니면 405를 돌려준다', () => {
    const response = handler.fetch(new Request('http://localhost/api/agent', { method: 'DELETE' }))

    expect(response.status).toBe(405)
  })
})
