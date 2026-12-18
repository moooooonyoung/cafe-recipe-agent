import { describe, expect, it } from 'vitest'
import { defaultStock } from '../data/stock'
import { emptyOrder, receive } from '../logic/orderFlow'
import { runAgent } from './loop'
import { saidTakeout } from './takeout'

const drink = { menuId: 'americano', temp: 'ice', tempEvidence: '아아', size: 'large', sizeEvidence: '큰 거' }
const run = (text: string) =>
  runAgent({ text, stock: defaultStock, hasOrder: false }, async () => ({
    content: { role: 'model', parts: [] },
    calls: [{ name: 'submit_order', args: { drinks: [drink] } }],
  }))

describe('포장', () => {
  it.each(['아아 큰 거 포장할게요', '테이크 아웃이요', '아아 가져갈게요'])('"%s"는 포장이다', (text) => {
    expect(saidTakeout(text)).toBe(true)
  })

  it.each(['아아 큰 거요', '포장 말고 매장에서 먹을게요', '포장 안 할게요'])('"%s"는 매장이다', (text) => {
    expect(saidTakeout(text)).toBe(false)
  })

  it('포장이라고 말한 주문은 포장으로 표시해서 화면 상태에 담는다', async () => {
    const result = await run('아아 큰 거 포장할게요')

    expect(result).toMatchObject({ kind: 'order', takeout: true })
    expect(receive(emptyOrder, result, defaultStock).state.takeout).toBe(true)
    expect(receive(emptyOrder, await run('아아 큰 거'), defaultStock).state.takeout).toBe(false)
  })
})
