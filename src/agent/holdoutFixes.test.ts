// holdout 첫 채점(12/18)에서 틀린 세 건의 재현 테스트. 모델 응답은 실제로 관찰한 모양이다.
import { describe, expect, it } from 'vitest'
import { defaultStock, type Stock } from '../data/stock'
import type { DraftDrink } from '../logic/order'
import { answer, emptyOrder, receive } from '../logic/orderFlow'
import { stockNotes } from '../logic/stockNotes'
import { soldOut } from '../logic/testHelpers'
import { runAgent, type ModelCall } from './loop'

const run = (text: string, call: ModelCall, stock: Stock = defaultStock) =>
  runAgent({ text, stock, hasOrder: false }, async () => ({ content: { role: 'model', parts: [] }, calls: [call] }))

describe('H01: 메뉴에 없는 것이 섞여도 음료 주문은 버리지 않는다', () => {
  const americano = { menuId: 'americano', temp: 'ice', tempEvidence: '아이스' }

  it.each(['not_order', 'menu'])('모델이 주문 전체에 %s를 붙여도 음료는 남는다', async (flag) => {
    // 케이크는 디저트로 팔게 돼서(desserts.test.ts), 여기서는 안 파는 것의 예를 쓴다
    const result = await run('아이스 아메리카노 두잔 아 샌드위치도 하나', {
      name: 'submit_order',
      args: { unsupported: [flag], drinks: [americano, americano, { menuId: 'unknown', unsupported: ['menu'] }] },
    })

    expect(result).toMatchObject({ kind: 'ask', rejected: [{ reason: 'menu' }] })
    expect('drinks' in result && result.drinks).toHaveLength(2)
  })

  it('음료가 하나도 없으면 그대로 주문이 아닌 것으로 본다', async () => {
    const result = await run('포장해 주실 수 있나요', { name: 'submit_order', args: { unsupported: ['not_order'], drinks: [] } })

    expect(result).toMatchObject({ kind: 'reject', reason: 'not_order' })
  })
})

describe('H04: 온도가 서로 다른 말이면 정하지 않고 확인한다', () => {
  const call = (temp: string, tempEvidence: string, menuId = 'americano'): ModelCall => ({
    name: 'submit_order',
    args: { drinks: [{ menuId, temp, tempEvidence, size: 'large', sizeEvidence: '라지' }] },
  })

  it.each([
    ['아아 따뜻하게 라지', 'hot', '따뜻하게', 'hot'],
    ['따뜻한 아아 라지', 'hot', '따뜻한', 'hot'],
    ['뜨아 라지 차갑게', 'ice', '차갑게', 'ice'],
  ])('%s', async (text, temp, evidence, confirm) => {
    const result = await run(text, call(temp, evidence))

    expect(result).toMatchObject({ kind: 'ask', drinks: [{ confirmTemp: confirm }] })
    expect('drinks' in result && result.drinks[0]).not.toHaveProperty('temp')
  })

  it.each([
    ['아아 차갑게 라지', 'ice', '차갑게'],
    ['아아 라지 하나 따뜻한 라떼 하나', 'ice', '아아'],
  ])('%s: 모순이 아니면 그대로 둔다', async (text, temp, evidence) => {
    expect(await run(text, call(temp, evidence))).toMatchObject({ kind: 'order', drinks: [{ temp }] })
  })

  it('답하면 확정되고 확인 표시가 남지 않는다', async () => {
    const result = await run('아아 따뜻하게 라지', call('hot', '따뜻하게'))
    const state = answer(receive(emptyOrder, result, defaultStock).state, 0, { temp: 'hot' }, defaultStock)

    expect(state.items[0].drink).toMatchObject({ temp: 'hot' })
    expect(state.items[0].drink).not.toHaveProperty('confirmTemp')
  })
})

describe('H10: 되묻는 시점에 품절과 대체를 알린다', () => {
  const oat: DraftDrink = { menuId: 'oat_latte', extraShots: 0, sweetness: 'none', memos: [] }

  it('작업 기록에 재고 확인과 대체 후보가 남는다', async () => {
    const result = await run(
      '오트라떼 한잔',
      { name: 'ask_staff', args: { drinks: [{ menuId: 'oat_latte' }] } },
      soldOut('oat_milk'),
    )

    expect(result.trace).toContainEqual(
      expect.objectContaining({ tool: 'check_stock', menuId: 'oat_latte', soldOut: ['oat_milk'] }),
    )
    expect(result.trace).toContainEqual({ tool: 'find_substitute', ingredient: 'oat_milk', substitute: 'milk' })
  })

  it('되묻기 카드에 적을 안내를 만든다', () => {
    expect(stockNotes(oat, soldOut('oat_milk'))).toEqual({ blocked: false, lines: ['오트밀크 품절 · 오트밀크 → 우유 대체'] })
    expect(stockNotes(oat, defaultStock)).toBeUndefined()
    expect(stockNotes(oat, soldOut('espresso'))).toEqual({ blocked: true, lines: ['에스프레소 품절'] })
    expect(stockNotes(oat, soldOut('ice'))).toEqual({ blocked: false, lines: ['얼음 품절 · HOT만 가능'] })
  })
})
