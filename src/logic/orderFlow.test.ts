import { describe, expect, it } from 'vitest'
import { defaultStock } from '../data/stock'
import type { AgentResult, DraftDrink } from './order'
import { answer, emptyOrder, receive } from './orderFlow'
import { soldOut } from './testHelpers'

const latte: DraftDrink = { menuId: 'latte', temp: 'ice', size: 'large', extraShots: 0, sweetness: 'none', memos: [] }
const ask = (...drinks: DraftDrink[]): AgentResult => ({ kind: 'ask', drinks, trace: [] })
const order = receive(emptyOrder, { kind: 'order', drinks: [latte as never], trace: [] }, defaultStock).state
const complete: AgentResult = { kind: 'complete', trace: [{ tool: 'complete_order' }] }

describe('되묻기 답', () => {
  it('빠진 온도와 사이즈를 다 고르면 주문이 확정된다', () => {
    let state = receive(emptyOrder, ask({ ...latte, temp: undefined, size: undefined }), defaultStock).state
    state = answer(state, 0, { temp: 'hot' }, defaultStock)
    expect(state.items).toHaveLength(0)
    state = answer(state, 0, { size: 'regular' }, defaultStock)

    expect(state.drafts).toHaveLength(0)
    expect(state.items[0].drink).toMatchObject({ temp: 'hot', size: 'regular' })
  })

  it('따뜻하게 드린다고 답하면 HOT으로 확정하고 얼음 메모는 뺀다', () => {
    const stock = soldOut('ice')
    let state = receive(emptyOrder, ask({ ...latte, memos: ['less_ice', 'light'] }), stock).state
    expect(state.items).toHaveLength(0)
    state = answer(state, 0, { acceptHot: true }, stock)

    expect(state.items[0].drink).toMatchObject({ temp: 'hot', memos: ['light'] })
  })

  it('따뜻한 것이 싫다고 하면 그 잔을 뺀다', () => {
    const stock = soldOut('ice')
    const state = receive(emptyOrder, ask(latte, { ...latte, temp: 'hot' }), stock).state

    expect(answer(state, 0, { remove: true }, stock).items).toHaveLength(1)
  })

  it('답하는 중에 고른 ICE도 얼음이 없으면 확정하지 않는다', () => {
    const stock = soldOut('ice')
    const state = receive(emptyOrder, ask({ ...latte, temp: undefined }), stock).state

    expect(answer(state, 0, { temp: 'ice' }, stock).items).toHaveLength(0)
  })
})

describe('결과 반영', () => {
  it('거부나 부족 재료 질문은 진행 중인 주문을 지우지 않는다', () => {
    const next = receive(order, { kind: 'reject', reason: 'decaf', trace: [] }, defaultStock).state

    expect(next.items).toEqual(order.items)
    expect(next.notice).toEqual({ kind: 'reject', reason: 'decaf' })
  })

  it('말로 완료하면 남은 잔을 차감하고 부족 경고를 기록한다', () => {
    const stock = { ...defaultStock, milk: 6 }
    const next = receive(order, complete, stock)

    expect(next.stock!.milk).toBe(5)
    expect(next.state.items.every((i) => i.done)).toBe(true)
    expect(next.state.trace.at(-1)).toEqual({ tool: 'flag_low_stock', ingredients: ['milk'] })
  })

  it('대체를 정하지 않은 잔이 있으면 차감하지 않는다', () => {
    const next = receive(order, complete, soldOut('milk'))

    expect(next.stock).toBeUndefined()
    expect(next.state.notice).toEqual({ kind: 'cannot_complete' })
    expect(next.state.items[0].done).toBe(false)
  })
})
