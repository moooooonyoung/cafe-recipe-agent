import { describe, expect, it } from 'vitest'
import handler from './handler'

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
