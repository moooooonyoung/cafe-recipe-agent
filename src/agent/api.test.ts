import { describe, expect, it, vi } from 'vitest'
import { createHandler } from './handler'
import type { Generate } from './loop'

const url = 'http://localhost/api/agent'
const post = (body: string) => new Request(url, { method: 'POST', body })

const fake: Generate = async () => ({
  content: { role: 'model', parts: [] },
  calls: [{ name: 'flag_low_stock', args: {} }],
})
const handler = createHandler(() => fake)

describe('/api/agent', () => {
  it('GET이면 환경변수 값은 빼고 상태만 돌려준다', async () => {
    const body = await (await handler.fetch(new Request(url))).json()

    expect(body.ok).toBe(true)
    expect(Object.values(body.env).every((v) => typeof v === 'boolean')).toBe(true)
  })

  it('GET과 POST가 아니면 405를 돌려준다', async () => {
    expect((await handler.fetch(new Request(url, { method: 'DELETE' }))).status).toBe(405)
  })

  it('주문 문장이 없거나 너무 길면 모델을 부르지 않고 400을 돌려준다', async () => {
    const generate = vi.fn(fake)
    const guarded = createHandler(() => generate)
    for (const body of ['깨진', 'null', '{}', JSON.stringify({ text: '아'.repeat(201) })]) {
      expect((await guarded.fetch(post(body))).status).toBe(400)
    }
    expect(generate).not.toHaveBeenCalled()
  })

  it('POST면 에이전트 결과를 돌려준다', async () => {
    const response = await handler.fetch(post(JSON.stringify({ text: '부족한 거 있어?', stock: { milk: 2 } })))

    expect(await response.json()).toEqual({
      kind: 'low_stock',
      trace: [{ tool: 'flag_low_stock', ingredients: ['milk'] }],
    })
  })

  it('모델 호출이 실패하면 원인은 숨기고 502를 돌려준다', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = createHandler(() => async () => {
      throw new Error('429 quota')
    })
    const response = await broken.fetch(post(JSON.stringify({ text: '아아' })))

    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({ error: 'agent_failed' })
    log.mockRestore()
  })
})
