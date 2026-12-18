import { describe, expect, it } from 'vitest'
import { defaultStock, type Stock } from '../data/stock'
import { answerDessert, completeAll, emptyOrder, hasOpenOrder, receive } from '../logic/orderFlow'
import { soldOut } from '../logic/testHelpers'
import { runAgent } from './loop'

const drink = { menuId: 'americano', temp: 'ice', tempEvidence: '아아', size: 'large', sizeEvidence: '큰 거' }
const run = (text: string, args: object, stock: Stock = defaultStock) =>
  runAgent({ text, stock, hasOrder: false }, async () => ({
    content: { role: 'model', parts: [] },
    calls: [{ name: 'submit_order', args: args as Record<string, unknown> }],
  }))
const stateOf = async (text: string, args: object) =>
  receive(emptyOrder, await run(text, args), defaultStock).state

describe('디저트 주문', () => {
  it('음료와 케이크를 같이 주문하고, 완료하면 둘 다 차감한다', async () => {
    const state = await stateOf('아아 큰 거 하나랑 치즈케이크 두 개', {
      drinks: [drink],
      desserts: [{ dessertId: 'cheesecake', count: 2 }],
    })
    const done = completeAll(state, defaultStock)!

    expect(done.stock.cheesecake).toBe(defaultStock.cheesecake - 2)
    expect(done.stock.espresso).toBe(defaultStock.espresso - 1)
    expect(hasOpenOrder(done.state)).toBe(false)
  })

  it('케이크 종류를 말하지 않았으면 모델이 골라도 되묻는다', async () => {
    const result = await run('케이크 하나 포장해주세요', { drinks: [], desserts: [{ dessertId: 'cheesecake', count: 1 }] })

    expect(result).toMatchObject({ kind: 'ask', takeout: true, desserts: [{ count: 1 }] })
    const state = receive(emptyOrder, result, defaultStock).state
    expect(completeAll(state, defaultStock)).toBeUndefined()
    expect(answerDessert(state, 0, 'chocolate_cake').desserts[0].dessertId).toBe('chocolate_cake')
  })

  it('모델이 케이크를 없는 음료로 담아도 디저트로 받는다', async () => {
    const result = await run('아아 큰 거 하나 초코 케이크 하나', {
      drinks: [drink, { menuId: 'unknown', unsupported: ['menu'] }],
    })

    expect(result).toMatchObject({ kind: 'order', desserts: [{ dessertId: 'chocolate_cake', count: 1 }] })
    expect(result).not.toHaveProperty('rejected')
  })

  it('케이크를 말하지 않았으면 모델이 넣은 디저트는 버린다', async () => {
    const result = await run('아아 큰 거 하나', { drinks: [drink], desserts: [{ dessertId: 'cheesecake', count: 1 }] })

    expect(result).not.toHaveProperty('desserts')
  })

  it('남은 개수보다 많으면 차감하지 않는다', async () => {
    const state = await stateOf('치즈케이크 하나', { drinks: [], desserts: [{ dessertId: 'cheesecake', count: 1 }] })

    expect(completeAll(state, soldOut('cheesecake'))).toBeUndefined()
  })
})
