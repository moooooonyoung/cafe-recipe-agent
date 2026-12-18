import { describe, expect, it } from 'vitest'
import { getMenu } from '../data/menus'
import { defaultStock } from '../data/stock'
import { completeDrink, lowStock, planDrinks } from './inventory'
import { applySubstitution, noDecisions, resolveOrder } from './substitution'
import { opts, soldOut } from './testHelpers'

const latte = getMenu('latte')

describe('완료하면 재고 차감', () => {
  it('라지에 샷을 추가해도 쓴 재료마다 1잔분만 줄어든다', () => {
    const lines = resolveOrder(latte, opts({ size: 'large', extraShots: 2 }), defaultStock)
    const next = completeDrink(defaultStock, lines)!
    expect([next.espresso, next.milk, next.ice]).toEqual([19, 19, 19])
    expect(next.oat_milk).toBe(20)
    expect(defaultStock.milk).toBe(20)
  })

  it('물은 차감하지 않는다', () => {
    const lines = resolveOrder(getMenu('americano'), opts(), defaultStock)
    expect(completeDrink(defaultStock, lines)!.water).toBe(defaultStock.water)
  })

  it('대체를 적용했으면 대체 재료가 줄어든다', () => {
    const stock = soldOut('milk')
    const decisions = applySubstitution(noDecisions, 'milk', 'oat_milk')
    const next = completeDrink(stock, resolveOrder(latte, opts(), stock, decisions))!
    expect(next.oat_milk).toBe(19)
    expect(next.milk).toBe(0)
  })

  it('대체를 정하지 않았거나 만들 수 없으면 차감하지 않는다', () => {
    for (const stock of [soldOut('milk'), soldOut('espresso')]) {
      expect(completeDrink(stock, resolveOrder(latte, opts(), stock))).toBeUndefined()
    }
  })
})

describe('여러 잔 주문', () => {
  it('앞의 잔이 재료를 다 쓰면 뒤의 잔은 대체를 제안한다', () => {
    const drink = { menu: latte, options: opts() }
    const [first, second] = planDrinks({ ...defaultStock, milk: 1 }, [drink, drink])
    expect(first.find((l) => l.id === 'milk')!.state).toBe('ok')
    expect(second.find((l) => l.id === 'milk')!.state).toBe('suggest')
  })

  it('만들 수 없는 잔은 재료를 빼지 않는다', () => {
    const stock = { ...soldOut('oat_milk', 'soy_milk', 'milk'), espresso: 1 }
    const americano = { menu: getMenu('americano'), options: opts() }
    const [, second] = planDrinks(stock, [{ menu: latte, options: opts() }, americano])
    expect(second.every((l) => l.state === 'ok')).toBe(true)
  })
})

describe('부족 경고', () => {
  it('5잔 이하면 부족으로 알리고 6잔은 알리지 않는다', () => {
    expect(lowStock({ ...defaultStock, milk: 5, ice: 6, soy_milk: 0 })).toEqual(['milk', 'soy_milk'])
  })
})
