// Vercel 화면 확인(12/18)에서 나온 버그의 재현 테스트
import { describe, expect, it } from 'vitest'
import { defaultStock } from '../data/stock'
import type { AgentResult, DraftDrink, DrinkOrder } from '../logic/order'
import { markOfferHot } from '../logic/offerHot'
import { answer, emptyOrder, hasOpenOrder, receive, switchToHot } from '../logic/orderFlow'
import { drinkDetails } from '../logic/summary'
import { soldOut } from '../logic/testHelpers'
import { runAgent, type ModelCall } from './loop'
import { runTool } from './tools'

const americano: DrinkOrder = {
  menuId: 'americano',
  temp: 'ice',
  size: 'large',
  extraShots: 0,
  sweetness: 'none',
  memos: [],
}
const ask = (...drinks: DraftDrink[]): AgentResult => ({ kind: 'ask', drinks, trace: [] })
const complete: AgentResult = { kind: 'complete', trace: [{ tool: 'complete_order' }] }

describe('1. 같은 음료가 여러 잔이면 샷·당도·메모로 구분한다', () => {
  it('되묻는 중에도 사이즈·샷·당도·메모가 모두 나온다', () => {
    const drink: DraftDrink = { ...americano, extraShots: 1, sweetness: 'less', memos: ['light'] }

    // 아메리카노의 기본 당도는 없음이라 '덜 달게'는 기본값과 다르다
    expect(drinkDetails(drink)).toEqual(['라지', '샷 +1', '당도 덜 달게', '연하게'])
    expect(drinkDetails({ ...drink, size: undefined })[0]).toBe('샷 +1')
  })
})

describe('2. 주문한 뒤 얼음이 떨어지면 HOT을 제안한다', () => {
  const order = receive(emptyOrder, { kind: 'order', drinks: [{ ...americano, memos: ['less_ice'] }], trace: [] }, defaultStock).state

  it('따뜻하게 바꾸면 HOT이 되고 얼음 메모는 빠진다', () => {
    expect(markOfferHot([order.items[0].drink], soldOut('ice'))[0].offerHot).toBe(true)
    expect(switchToHot(order, 0).items[0].drink).toMatchObject({ temp: 'hot', memos: [] })
  })
})

describe('3. [네, 따뜻하게]를 누르면 다음으로 넘어간다', () => {
  // 서버가 보내는 모양 그대로: offerHot이 붙어 있다
  const fromServer: DraftDrink = { ...americano, offerHot: true }

  it('HOT으로 확정되고 질문이 남지 않는다', () => {
    const stock = soldOut('ice')
    const state = answer(receive(emptyOrder, ask(fromServer), stock).state, 0, { acceptHot: true }, stock)

    expect(state.drafts).toEqual([])
    expect(state.items[0].drink.temp).toBe('hot')
    expect(state.items[0].drink).not.toHaveProperty('offerHot')
  })
})

describe('4. 말로 완료', () => {
  const run = (hasOrder: boolean) => {
    const calls: ModelCall[] = [{ name: 'complete_order', args: {} }]
    return runAgent({ text: '방금 주문 나갔어', stock: defaultStock, hasOrder }, async () => ({
      content: { role: 'model', parts: [] },
      calls,
    }))
  }

  it('완료할 주문이 없으면 못 알아들었다고 하지 않고 주문이 없다고 한다', async () => {
    expect(await run(false)).toMatchObject({ kind: 'reject', reason: 'no_order' })
  })

  it('확인할 것이 남은 주문도 주문이 있는 것으로 보고, 차감하지 않고 알린다', () => {
    const stock = soldOut('ice')
    const state = receive(emptyOrder, ask({ ...americano, offerHot: true }), stock).state
    expect(hasOpenOrder(state)).toBe(true)

    const next = receive(state, complete, stock)
    expect(next.stock).toBeUndefined()
    expect(next.state.notice).toEqual({ kind: 'cannot_complete' })
    expect(next.state.drafts).toHaveLength(1)
  })

  it('얼음 질문에 답한 주문은 말로 완료된다', () => {
    const stock = soldOut('ice')
    const state = answer(receive(emptyOrder, ask({ ...americano, offerHot: true }), stock).state, 0, { acceptHot: true }, stock)

    expect(receive(state, complete, stock).stock!.espresso).toBe(19)
  })
})

describe('5. 줄임말로 메뉴 찾기', () => {
  const search = (query: string) => {
    const run = runTool('search_menu', { query }, defaultStock)
    return 'step' in run && run.step.tool === 'search_menu' ? run.step.menuIds : undefined
  }

  it.each([
    ['아아', ['americano']],
    ['아아 라지', ['americano']],
    ['뜨아', ['americano']],
    ['아바라', ['vanilla_latte']],
    ['아이스 라떼', ['latte', 'oat_latte']],
    ['카페라떼', ['latte']],
    ['바닐라 라떼', ['vanilla_latte']],
    ['라떼 오트로', ['oat_latte']],
    ['아이스 초코', ['choco_latte']],
    ['에이드', ['lemon_ade', 'grapefruit_ade']],
  ])('%s', (query, expected) => {
    expect(search(query)).toEqual(expected)
  })

  it('작업 기록의 재고 확인은 주문한 당도로 판단한다', () => {
    const run = runTool('check_stock', { menuId: 'vanilla_latte', sweetness: 'none' }, soldOut('vanilla_syrup'))

    expect('step' in run && run.step).toMatchObject({ status: 'ok' })
  })
})
