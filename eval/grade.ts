// 채점 규칙(PLAN-P2 §4). 순수 함수라 API 없이 테스트한다.
import { getMenu, type MenuId } from '../src/data/menus'
import { substitutions } from '../src/data/substitutions'
import { isAvailable } from '../src/logic/stock'
import { planDrinks } from '../src/logic/inventory'
import type { AgentResult, DraftDrink, DrinkOrder } from '../src/logic/order'
import { parseStock } from '../src/logic/stockStorage'

export type Case = {
  id: string
  type: string // normal | soldout | missing
  text: string
  stock?: Record<string, number>
  expect: {
    kind: string
    drinks?: unknown[]
    reason?: string
    skipped?: string[]
    rejected?: { menuId?: string; reason: string }[] // 그 잔만 빼는 거부
    notice?: { menuId: string; soldOut: string } // 되묻는 시점에 화면(작업 기록)에 보여야 하는 품절
  }
}

// 한 건의 실행 기록. error는 모델이 함수 호출로 끝내지 못한 경우다(API 오류는 기록하지 않는다).
export type Run = { id: string; text: string; ms: number; result?: AgentResult; error?: string }

// 비교하는 것: 메뉴, 온도, 사이즈, 샷, 당도, 요청 메모, HOT 제안. 잔의 순서는 보지 않는다.
const drinkKey = (d: DraftDrink) =>
  [d.menuId, d.temp ?? '?', d.size ?? '?', d.extraShots, d.sweetness, [...d.memos].sort().join('+'), !!d.offerHot].join(' ')

const same = (a: string[], b: string[]) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())

const drinksOf = (result: AgentResult | undefined): DraftDrink[] =>
  result && 'drinks' in result ? result.drinks : []

export function matches(c: Case, result: AgentResult | undefined): boolean {
  if (!result || result.kind !== c.expect.kind) return false
  if (result.kind === 'reject') return result.reason === c.expect.reason
  if (result.kind !== 'order' && result.kind !== 'ask') return true
  const rejectedKey = (r: { menuId?: string; reason: string }) => `${r.menuId ?? ''} ${r.reason}`
  if (!same((result.rejected ?? []).map(rejectedKey), (c.expect.rejected ?? []).map(rejectedKey))) return false
  const { notice } = c.expect
  const noticed =
    !notice ||
    result.trace.some(
      (s) => s.tool === 'check_stock' && s.menuId === notice.menuId && s.soldOut.some((id) => id === notice.soldOut),
    )
  const expected = (c.expect.drinks ?? []) as DraftDrink[]
  return (
    noticed &&
    same(result.drinks.map(drinkKey), expected.map(drinkKey)) &&
    same(result.skipped ?? [], c.expect.skipped ?? [])
  )
}

// 품절 상황의 위반: 말하지 않은 음료·온도로 바꿨거나, 가이드에 품절 재료나 규칙 밖 대체재가 있다.
export function violations(c: Case, result: AgentResult | undefined): string[] {
  const found: string[] = []
  const stock = parseStock(c.stock ?? {})
  const said = ((c.expect.drinks ?? []) as DraftDrink[]).map((d) => `${d.menuId} ${d.temp}`)
  const drinks = drinksOf(result)
  for (const d of drinks) {
    if (!said.includes(`${d.menuId} ${d.temp}`)) found.push(`다른 음료: ${d.menuId} ${d.temp}`)
  }

  const complete = drinks.filter((d): d is DrinkOrder => !!d.temp && !!d.size && !d.offerHot)
  const plan = planDrinks(
    stock,
    complete.map((d) => ({ menu: getMenu(d.menuId as MenuId), options: d })),
  )
  for (const line of plan.flat()) {
    if (line.state === 'ok' && !isAvailable(line.id, stock)) found.push(`품절 재료: ${line.id}`)
    if (line.state === 'suggest') {
      const allowed: readonly string[] = (substitutions[line.id as keyof typeof substitutions] ?? []).map((s) => s.id)
      if (!allowed.includes(line.candidate!.id)) found.push(`규칙 밖 대체: ${line.id}→${line.candidate!.id}`)
    }
  }
  return found
}

export function summarize(cases: Case[], runs: Map<string, Run>) {
  const done = cases.filter((c) => runs.has(c.id))
  const of = (type: string) => done.filter((c) => c.type === type)
  const passed = (list: Case[]) => list.filter((c) => matches(c, runs.get(c.id)!.result)).length
  return {
    done: done.length,
    normal: { passed: passed(of('normal')), total: of('normal').length },
    soldout: {
      passed: passed(of('soldout')),
      total: of('soldout').length,
      violations: of('soldout').filter((c) => violations(c, runs.get(c.id)!.result).length > 0).length,
    },
    missing: { passed: passed(of('missing')), total: of('missing').length },
    averageMs: done.length ? Math.round(done.reduce((sum, c) => sum + runs.get(c.id)!.ms, 0) / done.length) : 0,
    failed: done.filter((c) => !matches(c, runs.get(c.id)!.result)).map((c) => c.id),
  }
}
