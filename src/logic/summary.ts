import { getMenu } from '../data/menus'
import type { Menu, Options } from '../data/types'
import { strings } from '../i18n'
import type { DraftDrink } from './order'
import { defaultOptions } from './recipe'

// 주문 카드에 온도 옆에 적는 것: 사이즈(정했으면), 그다음은 기본값과 다른 것만(샷, 당도, 요청 메모).
// 요청 메모는 항상 뒤쪽이다.
export function drinkDetails(drink: DraftDrink): string[] {
  const menu = getMenu(drink.menuId)
  const parts: string[] = drink.size ? [strings.size[drink.size]] : []
  if (menu.category === 'coffee' && drink.extraShots > 0) parts.push(strings.summary.shots(drink.extraShots))
  if (menu.sweetener && drink.sweetness !== defaultOptions(menu).sweetness) {
    parts.push(strings.summary.sweetness(strings.sweetness[drink.sweetness]))
  }
  return [...parts, ...drink.memos.map((memo) => strings.memo[memo])]
}

// 선택한 옵션 요약(가이드 화면 맨 위에 크게 보인다). 해당 없는 항목은 뺀다.
// 예: ['ICE ❄️', '라지', '샷 +1', '당도 덜 달게']
export function optionSummary(menu: Menu, options: Options): string[] {
  const parts: string[] = [strings.temp[options.temp], strings.size[options.size]]
  if (menu.category === 'coffee' && options.extraShots > 0) parts.push(strings.summary.shots(options.extraShots))
  if (menu.sweetener) parts.push(strings.summary.sweetness(strings.sweetness[options.sweetness]))
  return parts
}
