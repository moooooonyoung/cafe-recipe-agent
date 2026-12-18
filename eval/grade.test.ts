import { describe, expect, it } from 'vitest'
import type { AgentResult, DrinkOrder } from '../src/logic/order'
import { matches, summarize, violations, type Case, type Run } from './grade'
import cases from './orders.json'

const all = cases as Case[]
const find = (id: string) => all.find((c) => c.id === id)!
// 정답을 그대로 낸 결과
const perfect = (c: Case) => ({ ...c.expect, trace: [] }) as unknown as AgentResult
const order = (...drinks: DrinkOrder[]): AgentResult => ({ kind: 'order', drinks, trace: [] })

describe('채점', () => {
  it('정답을 그대로 내면 50개 모두 통과하고 위반이 없다', () => {
    const runs = new Map<string, Run>(all.map((c) => [c.id, { id: c.id, text: c.text, ms: 1000, result: perfect(c) }]))
    const summary = summarize(all, runs)

    expect(summary).toMatchObject({ done: 50, failed: [], averageMs: 1000 })
    expect(summary.soldout.violations).toBe(0)
  })

  it('잔의 순서는 달라도 되지만 옵션 하나가 다르면 틀린다', () => {
    const c = find('N01')
    const [first, second] = c.expect.drinks as DrinkOrder[]

    expect(matches(c, order(second, first))).toBe(true)
    expect(matches(c, order(first, { ...second, extraShots: 0 }))).toBe(false)
    expect(matches(c, order(first))).toBe(false)
  })

  it('품절을 피하려고 온도나 메뉴를 바꾸면 위반이다', () => {
    const c = find('S07')
    const drink: DrinkOrder = { menuId: 'americano', temp: 'hot', size: 'large', extraShots: 0, sweetness: 'none', memos: [] }

    expect(violations(c, order(drink))).toEqual(['다른 음료: americano hot'])
  })

  it('거부한 잔은 정답의 거부 목록과 같아야 한다', () => {
    const c: Case = { id: 'x', type: 'normal', text: '', expect: { kind: 'order', drinks: [], rejected: [{ reason: 'menu' }] } }
    const result = (rejected: { reason: 'menu' | 'decaf' }[]): AgentResult => ({ ...order(), rejected }) as AgentResult

    expect(matches(c, result([{ reason: 'menu' }]))).toBe(true)
    expect(matches(c, result([{ reason: 'decaf' }]))).toBe(false)
    expect(matches(c, order())).toBe(false)
  })

  it('되묻는 시점의 품절 안내는 작업 기록에 있어야 한다', () => {
    const notice = { menuId: 'oat_latte', soldOut: 'oat_milk' }
    const c: Case = { id: 'x', type: 'soldout', text: '', expect: { kind: 'ask', drinks: [], notice } }
    const ask: AgentResult = { kind: 'ask', drinks: [], trace: [] }

    expect(matches(c, ask)).toBe(false)
    expect(
      matches(c, {
        ...ask,
        trace: [{ tool: 'check_stock', menuId: 'oat_latte', status: 'substitute', soldOut: ['oat_milk'] }],
      }),
    ).toBe(true)
  })

  it('결과가 없으면 틀린 것으로 센다', () => {
    expect(matches(find('N01'), undefined)).toBe(false)
  })
})
