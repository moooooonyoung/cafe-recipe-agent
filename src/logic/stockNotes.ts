// 되묻는 중인 잔의 품절 안내. 손님에게 온도·사이즈를 물을 때 품절도 같이 말할 수 있게 한다.
import { getMenu } from '../data/menus'
import type { Stock } from '../data/stock'
import type { Temperature } from '../data/types'
import { ingredientNames, strings } from '../i18n'
import type { DraftDrink } from './order'
import { blockedReason, statusOf } from './status'
import { resolveOrder } from './substitution'

export function stockNotes(drink: DraftDrink, stock: Stock): { blocked: boolean; lines: string[] } | undefined {
  const menu = getMenu(drink.menuId)
  // 온도를 아직 모르면 팔 수 있는 온도를 모두 본다(사이즈는 재료 종류에 영향이 없다)
  const temps: readonly Temperature[] = drink.temp ? [drink.temp] : menu.temps
  const results = temps.map((temp) => {
    const options = { temp, size: drink.size ?? 'regular', extraShots: drink.extraShots, sweetness: drink.sweetness }
    const lines = resolveOrder(menu, options, stock)
    return { temp, lines, blocked: statusOf(lines) === 'blocked' }
  })
  const workable = results.filter((r) => !r.blocked)
  if (workable.length === 0) return { blocked: true, lines: [blockedReason(results[0].lines)] }

  const notes = new Set<string>()
  const other = results.find((r) => r.blocked)
  if (other) {
    notes.add(blockedReason(other.lines) + strings.reason.separator + strings.reason.onlyTemp[workable[0].temp])
  }
  for (const { lines } of workable) {
    for (const line of lines) {
      if (line.state !== 'suggest') continue
      const name = ingredientNames[line.id]
      const to = strings.reason.substitute(name, ingredientNames[line.candidate!.id])
      notes.add(strings.reason.soldOut(name) + strings.reason.separator + to)
    }
  }
  return notes.size > 0 ? { blocked: false, lines: [...notes] } : undefined
}
