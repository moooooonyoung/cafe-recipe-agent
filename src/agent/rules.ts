// 뜻이 정해진 말은 모델에 맡기지 않고 코드가 정한다.
import { getMenu, type MenuId } from '../data/menus'
import type { Menu, Size, Temperature } from '../data/types'
import { menuText } from '../i18n'
import type { DraftDrink, Memo } from '../logic/order'

const squash = (text: string) => text.replace(/\s+/g, '').toLowerCase()

// 온도가 정해진 줄임말
const nicknames: Partial<Record<MenuId, Partial<Record<Temperature, string>>>> = {
  americano: { ice: '아아', hot: '뜨아' },
  vanilla_latte: { ice: '아바라' },
}

// 줄임말로 알 수 있는 온도. 같은 메뉴를 다른 말로도 불렀으면("아아 하나 뜨아 하나",
// "아아 하나 아메리카노 하나") 어느 잔인지 알 수 없어 정하지 않는다.
export function nicknameTemp(menuId: MenuId, input: string): Temperature | undefined {
  const text = squash(input)
  const said = Object.entries(nicknames[menuId] ?? {}).filter(([, name]) => text.includes(name))
  if (said.length !== 1 || text.includes(squash(menuText[menuId].name))) return undefined
  return said[0][0] as Temperature
}

// "시럽 넣어서"처럼 양을 말하지 않았으면 '보통'
export function plainSyrup(input: string, evidence: unknown): boolean {
  const amount = /덜|많이|달게|달달|조금|듬뿍|빼|더|두번|펌프/
  return (
    typeof evidence === 'string' &&
    evidence.includes('시럽') &&
    !amount.test(squash(evidence)) &&
    /시럽(을|좀)?넣/.test(squash(input)) &&
    !amount.test(squash(input))
  )
}

const sizes: [Size, RegExp][] = [
  ['large', /라지|큰(거|걸|사이즈)/g],
  ['regular', /레귤러|작은(거|걸|사이즈)/g],
]
const splitMemos: [Memo, string][] = [
  ['light', '연하게'],
  ['strong', '진하게'],
  ['less_ice', '얼음적게'],
  ['more_ice', '얼음많이'],
]

// "라지 두 잔인데 하나만 연하게": 같은 음료를 나눠 말했으면 사이즈는 모두에, 메모는 한 잔에 붙인다.
export function fillSplit(drinks: DraftDrink[], input: string): DraftDrink[] {
  const text = squash(input)
  const oneMenu = drinks.length > 1 && drinks.every((d) => d.menuId === drinks[0].menuId)
  if (!oneMenu || !/(두|세|네|[2-9])잔.*하나(는|만)/.test(text)) return drinks

  const said = sizes.filter(([, pattern]) => text.match(pattern))
  let next = said.length === 1 ? drinks.map((d) => ({ ...d, size: d.size ?? said[0][0] })) : drinks

  const menu: Menu = getMenu(drinks[0].menuId)
  for (const [memo, word] of splitMemos) {
    const ice = memo === 'less_ice' || memo === 'more_ice'
    if (!new RegExp(`하나(는|만)${word}`).test(text) || next.some((d) => d.memos.includes(memo))) continue
    if (ice && !menu.temps.includes('ice')) continue
    next = next.map((d, i) => (i === next.length - 1 ? { ...d, memos: [...d.memos, memo] } : d))
  }
  return next
}
