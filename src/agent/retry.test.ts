import { describe, expect, it, vi } from 'vitest'
import type { Generate, ModelTurn } from './loop'
import { RETRY_DELAY_MS, withRetry } from './retry'

const turn: ModelTurn = { content: { role: 'model', parts: [] }, calls: [] }
const failure = (status: number) => Object.assign(new Error(`${status}`), { status })
const noWait = async () => {}

describe('모델 호출 재시도', () => {
  it('과부하(503)면 잠깐 기다렸다 다시 불러 성공한다', async () => {
    const generate = vi.fn<Generate>().mockRejectedValueOnce(failure(503)).mockResolvedValue(turn)
    const sleep = vi.fn(noWait)

    expect(await withRetry(generate, sleep)([])).toBe(turn)
    expect(sleep).toHaveBeenCalledWith(RETRY_DELAY_MS)
    expect(generate).toHaveBeenCalledTimes(2)
  })

  it('두 번 다 503이면 한 번만 더 부르고 실패를 알린다', async () => {
    const generate = vi.fn<Generate>().mockRejectedValue(failure(503))

    await expect(withRetry(generate, noWait)([])).rejects.toThrow('503')
    expect(generate).toHaveBeenCalledTimes(2)
  })

  it('한도 초과(429)는 다시 부르지 않는다', async () => {
    const generate = vi.fn<Generate>().mockRejectedValue(failure(429))

    await expect(withRetry(generate, noWait)([])).rejects.toThrow('429')
    expect(generate).toHaveBeenCalledTimes(1)
  })
})
