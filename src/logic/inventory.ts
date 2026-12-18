// 잔 수 재고의 차감과 경고. 음료 1잔은 쓴 재료마다 1잔분을 쓴다(라지·샷 추가도 1).
import { ingredients, type IngredientId, type IngredientInfo } from '../data/ingredients'
import { LOW_STOCK_SERVINGS, type Stock } from '../data/stock'
import type { Menu, Options } from '../data/types'
import { statusOf } from './status'
import { resolveOrder, type ResolvedLine } from './substitution'

// 항상 있는 재료(물)는 세지 않는다
function isCounted(id: IngredientId): boolean {
  const info: IngredientInfo = ingredients[id]
  return !info.alwaysAvailable
}

// 주어진 재료를 1잔분씩 뺀 새 재고
function deduct(stock: Stock, ids: Iterable<IngredientId>): Stock {
  const next = { ...stock }
  for (const id of new Set(ids)) {
    if (isCounted(id)) next[id] = Math.max(0, next[id] - 1)
  }
  return next
}

// 음료 1잔 완료. 대체를 정하지 않았거나 만들 수 없는 재료가 있으면 차감하지 않고 undefined.
export function completeDrink(stock: Stock, lines: readonly ResolvedLine[]): Stock | undefined {
  if (lines.some((l) => l.state === 'suggest' || l.state === 'blocked')) return undefined
  return deduct(
    stock,
    lines.map((l) => l.use),
  )
}

export type Drink = { menu: Menu; options: Options }

// 여러 잔을 순서대로 가상 차감해서, 잔마다 그 시점에 만들 수 있는지 계산한다.
// 대체를 제안하는 재료는 그 후보를 쓰는 것으로 보고 뺀다. 만들 수 없는 잔은 아무것도 빼지 않는다.
export function planDrinks(stock: Stock, drinks: readonly Drink[]): ResolvedLine[][] {
  let left = stock
  return drinks.map(({ menu, options }) => {
    const lines = resolveOrder(menu, options, left)
    if (statusOf(lines) !== 'blocked') {
      left = deduct(
        left,
        lines.map((l) => (l.state === 'suggest' ? l.candidate!.id : l.use)),
      )
    }
    return lines
  })
}

// 기준선 이하인 재료(품절 포함)
export function lowStock(stock: Stock): IngredientId[] {
  return (Object.keys(ingredients) as IngredientId[]).filter((id) => isCounted(id) && stock[id] <= LOW_STOCK_SERVINGS)
}
