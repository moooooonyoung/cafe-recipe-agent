// 모델이 과부하(503)면 잠깐 기다렸다 한 번만 다시 부른다. 다른 오류(한도 초과 등)는 바로 넘긴다.
import type { Generate } from './loop'

export const RETRY_DELAY_MS = 1500

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function withRetry(generate: Generate, sleep = wait): Generate {
  return async (contents) => {
    try {
      return await generate(contents)
    } catch (error) {
      if ((error as { status?: unknown }).status !== 503) throw error
      await sleep(RETRY_DELAY_MS)
      return generate(contents)
    }
  }
}
