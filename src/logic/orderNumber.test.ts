import { describe, expect, it } from 'vitest'
import { defaultStock } from '../data/stock'
import type { AgentResult, DrinkOrder } from './order'
import { callMessage, completeAll, emptyOrder, receive } from './orderFlow'

const drink: DrinkOrder = { menuId: 'americano', temp: 'ice', size: 'large', extraShots: 0, sweetness: 'none', memos: [] }
const order: AgentResult = { kind: 'order', drinks: [drink], trace: [] }

describe('주문번호', () => {
  it('주문마다 번호가 올라가고 99 다음은 1이다', () => {
    const first = receive(emptyOrder, order, defaultStock).state

    expect(first.number).toBe(1)
    expect(receive(first, order, defaultStock).state.number).toBe(2)
    expect(receive({ ...first, number: 99 }, order, defaultStock).state.number).toBe(1)
  })

  it('거부된 말은 번호를 쓰지 않는다', () => {
    const rejected = receive({ ...emptyOrder, number: 3 }, { kind: 'reject', reason: 'not_order', trace: [] }, defaultStock)

    expect(rejected.state.number).toBe(3)
  })

  it('모두 완성하면 손님을 부르는 말이 생긴다', () => {
    const state = receive({ ...emptyOrder, number: 6 }, order, defaultStock).state

    expect(callMessage(state)).toBeUndefined()
    expect(callMessage(completeAll(state, defaultStock)!.state)).toBe('07번 손님 음료 나왔습니다~')
  })
})
