// 평가셋(eval/orders.json)의 정답 자체가 데이터·규칙과 맞는지 검사한다. API는 부르지 않는다.
import { describe, expect, it } from 'vitest'
import cases from '../../eval/orders.json'
import { getMenu, type MenuId } from '../data/menus'
import { planDrinks } from '../logic/inventory'
import type { DraftDrink } from '../logic/order'
import { parseStock } from '../logic/stockStorage'
import { statusOf } from '../logic/status'
import { markOfferHot } from '../logic/offerHot'
import { isComplete } from './validate'

const drinksOf = (c: (typeof cases)[number]) => ('drinks' in c.expect ? (c.expect.drinks as DraftDrink[]) : [])
const stockOf = (c: (typeof cases)[number]) => parseStock('stock' in c ? c.stock : {})

describe('평가셋', () => {
  it('일반 30개, 품절 10개, 누락 10개이고 번호와 문장이 겹치지 않는다', () => {
    const count = (type: string) => cases.filter((c) => c.type === type).length
    expect([count('normal'), count('soldout'), count('missing')]).toEqual([30, 10, 10])
    expect(new Set(cases.map((c) => c.id)).size).toBe(50)
    expect(new Set(cases.map((c) => c.text)).size).toBe(50)
  })

  it('정답의 메뉴와 온도가 데이터에 있고, 되묻기 정답만 빠진 항목이나 HOT 제안이 있다', () => {
    for (const c of cases) {
      for (const d of drinksOf(c)) {
        const menu = getMenu(d.menuId as MenuId)
        if (d.temp) expect(menu.temps, c.id).toContain(d.temp)
      }
      const needsAsk = drinksOf(c).some((d) => !isComplete(d) || d.offerHot)
      if (c.expect.kind !== 'reject') expect(c.expect.kind, c.id).toBe(needsAsk ? 'ask' : 'order')
    }
  })

  it('HOT 제안 정답이 규칙과 같다', () => {
    for (const c of cases) {
      const offered = markOfferHot(drinksOf(c).map(({ offerHot: _, ...d }) => d), stockOf(c))
      expect(offered, c.id).toEqual(drinksOf(c))
    }
  })

  it('품절 정답의 가이드 상태와 대체재가 규칙 엔진의 계산과 같다', () => {
    for (const c of cases) {
      if (!('guide' in c.expect)) continue
      const drinks = drinksOf(c).filter(isComplete)
      const plan = planDrinks(
        stockOf(c),
        drinks.map((d) => ({ menu: getMenu(d.menuId), options: d })),
      )
      const actual = plan.map((lines) => {
        const substitutes = Object.fromEntries(
          lines.filter((l) => l.state === 'suggest').map((l) => [l.id, l.candidate!.id]),
        )
        const status = statusOf(lines)
        return status === 'substitute' ? { status, substitutes } : { status }
      })
      expect(actual, c.id).toEqual(c.expect.guide)
    }
  })
})
