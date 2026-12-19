// 작업 기록의 되묻기 문구는 실제로 빠진 항목만 말한다("아아 두잔"은 사이즈만).
import { describe, expect, it } from 'vitest'
import { defaultStock } from '../data/stock'
import { traceText } from '../logic/traceText'
import { runAgent } from './loop'

const asked = async (text: string, name: string, args: Record<string, unknown>) => {
  const result = await runAgent({ text, stock: defaultStock, hasOrder: false }, async () => ({
    content: { role: 'model', parts: [] },
    calls: [{ name, args }],
  }))
  return traceText(result.trace[result.trace.length - 1]).text
}

describe('되묻기 작업 기록', () => {
  const americano = { menuId: 'americano' }

  it('사이즈만 빠졌으면 사이즈만 적는다', async () => {
    expect(await asked('아아 두잔', 'ask_staff', { drinks: [americano, americano] })).toBe('사이즈 되묻기')
  })

  it('온도만 빠졌으면 온도만 적는다(코드가 되묻는 경우도)', async () => {
    const drinks = [{ ...americano, size: 'large', sizeEvidence: '라지' }]

    expect(await asked('아메리카노 라지 하나', 'submit_order', { drinks })).toBe('온도 되묻기')
  })

  it('여러 가지가 빠졌으면 모두 적는다', async () => {
    const args = { drinks: [americano], desserts: [{ dessertId: 'cake', count: 1 }] }

    expect(await asked('아메리카노 하나랑 케이크 하나', 'ask_staff', args)).toBe('온도·사이즈·케이크 종류 되묻기')
  })
})
