// 모델이 보낸 음료 목록을 검사한다. 모델의 말은 믿지 않고 여기를 통과한 것만 쓴다.
import { menus, type MenuId } from '../data/menus'
import type { ExtraShots, Menu, Size, Sweetness, Temperature } from '../data/types'
import { menuAliases, menuText } from '../i18n'
import {
  memos,
  rejectReasons,
  skippableRequests,
  type DraftDrink,
  type DrinkOrder,
  type Memo,
  type RejectedDrink,
  type RejectReason,
  type SkippedRequest,
} from '../logic/order'
import { defaultOptions, sweetnessLevels } from '../logic/recipe'
import { fillSplit, nicknameTemp, plainSyrup } from './rules'

export const MAX_DRINKS = 10

export type Validated =
  | { drinks: DraftDrink[]; rejected: RejectedDrink[]; skipped: SkippedRequest[] }
  | { reject: RejectReason }

const squash = (text: string) => text.replace(/\s+/g, '').toLowerCase()

// 근거로 댄 표현이 정말 주문 문장에 있는지. 없으면 말하지 않은 것으로 본다(추측 방지).
function said(input: string, evidence: unknown): boolean {
  return typeof evidence === 'string' && squash(evidence) !== '' && squash(input).includes(squash(evidence))
}

function oneOf<T>(values: readonly T[], value: unknown): value is T {
  return values.includes(value as T)
}

// 온도가 정해진 줄임말에 반대 온도를 붙인 말("아아 따뜻하게"). 붙여 말한 것만 본다:
// "아아 하나 따뜻한 라떼 하나"의 '따뜻한'은 라떼에 대한 말이다.
const quantity = '(라지|레귤러|큰거|큰걸로|작은거|작은걸로|하나|한잔|두잔|세잔|[0-9]+잔|는|은|도|로|를)*'
const contradictions: { menuId: MenuId; said: Temperature; pattern: RegExp }[] = [
  { menuId: 'americano', nickname: '아아', said: 'hot' as const },
  { menuId: 'vanilla_latte', nickname: '아바라', said: 'hot' as const },
  { menuId: 'americano', nickname: '뜨아', said: 'ice' as const },
].map(({ menuId, nickname, said }) => {
  const [after, before] =
    said === 'hot'
      ? ['(따뜻하게|뜨겁게|따뜻한걸로|따뜻한거로|핫으로)', '(따뜻한|뜨거운)']
      : ['(차갑게|시원하게|차가운걸로|차가운거로|아이스로)', '(차가운|시원한|아이스)']
  return { menuId: menuId as MenuId, said, pattern: new RegExp(`${nickname}${quantity}${after}|${before}${nickname}`) }
})

function validateDrink(raw: unknown, input: string): DraftDrink | RejectReason {
  if (typeof raw !== 'object' || raw === null) return 'other'
  const d = raw as Record<string, unknown>
  const menu: Menu | undefined = menus.find((m) => m.id === d.menuId)
  if (!menu) return 'menu'
  const base = defaultOptions(menu)

  // 온도: 하나만 파는 메뉴는 자동으로 채운다
  let temp: Temperature | undefined
  if (said(input, d.tempEvidence) && (d.temp === 'hot' || d.temp === 'ice')) {
    if (!menu.temps.includes(d.temp)) return 'option'
    temp = d.temp
  } else if (menu.temps.length === 1) {
    temp = menu.temps[0]
  }
  const confirmTemp = contradictions.find((c) => c.menuId === menu.id && c.pattern.test(squash(input)))?.said
  if (confirmTemp) temp = undefined
  else temp ??= nicknameTemp(menu.id as MenuId, input)

  const size: Size | undefined =
    said(input, d.sizeEvidence) && oneOf<Size>(['regular', 'large'], d.size) ? d.size : undefined

  const extraShots = d.extraShots ?? 0
  if (!oneOf<ExtraShots>([0, 1, 2], extraShots)) return 'option'
  if (extraShots > 0 && menu.category !== 'coffee') return 'option'

  // 당도: 말하지 않았으면 메뉴 기본값
  let sweetness: Sweetness = base.sweetness
  if (said(input, d.sweetnessEvidence) && d.sweetness !== undefined) {
    if (!oneOf(sweetnessLevels, d.sweetness)) return 'option'
    if (!menu.sweetener) return 'option'
    sweetness = d.sweetness
    if (plainSyrup(input, d.sweetnessEvidence)) sweetness = 'normal'
  }

  const rawMemos = d.memos ?? []
  if (!Array.isArray(rawMemos) || !rawMemos.every((m) => oneOf<Memo>(memos, m))) return 'other'
  const list = [...new Set(rawMemos as Memo[])]
  const both = (a: Memo, b: Memo) => list.includes(a) && list.includes(b)
  if (both('less_ice', 'more_ice') || both('light', 'strong')) return 'option'
  if (temp === 'hot' && (list.includes('less_ice') || list.includes('more_ice'))) return 'option'

  return {
    menuId: menu.id as MenuId,
    ...(temp && { temp }),
    ...(confirmTemp && { confirmTemp }),
    ...(size && { size }),
    extraShots,
    sweetness,
    memos: list,
  }
}

// "라떼 ~ 오트로/오트밀크로"는 우유 변경이 아니라 오트 라떼 주문이다
const askedForOat = /(오트|오트밀크|오트우유)로/

// 우유를 바꿀 수 없는데 우유가 들어가는 메뉴(바닐라 라떼, 초코 라떼 등)
const fixedMilkMenus = menus.filter(
  (m: Menu) => m.id !== 'latte' && m.id !== 'oat_latte' && Object.values(m.recipes).some((r) => r && 'milk' in r),
)
// 메뉴 이름과 "오트" 사이에 올 수 있는 말. 다른 음료 이름이 끼면 그 음료에 대한 말이다.
const between = '(아이스|따뜻한|따뜻하게|뜨거운|핫|라지|레귤러|큰거|큰걸로|작은거|하나|한잔|는|은|도)*'

// "바닐라 라떼 ~ 오트로"처럼 우유를 바꿀 수 없는 메뉴를 오트로 달라고 했는지.
// otherOat: 그 말 말고도 오트를 찾는 곳이 있는지(따로 주문한 오트 라떼)
function fixedMilkAskedOat(input: string) {
  let rest = squash(input)
  const ids = new Set<string>()
  for (const menu of fixedMilkMenus) {
    const id = menu.id as MenuId
    const terms = [menuText[id].name, ...(menuAliases[id] ?? [])].map(squash).join('|')
    const pattern = new RegExp(`((${terms})${between}오트|오트(${terms}))`, 'g')
    if (!pattern.test(rest)) continue
    ids.add(id)
    rest = rest.replace(pattern, '')
  }
  return { ids, otherOat: rest.includes('오트') }
}

// 음료마다 따로 검사한다. 안 되는 잔은 사유와 함께 빼고 나머지는 진행한다.
// withDesserts: 디저트가 있으면 음료가 없어도 주문이다
export function validateDrinks(raw: unknown, input: string, withDesserts = false): Validated {
  if (!Array.isArray(raw) || raw.length === 0) {
    return withDesserts ? { drinks: [], rejected: [], skipped: [] } : { reject: 'not_order' }
  }
  if (raw.length > MAX_DRINKS) return { reject: 'too_many' }

  const drinks: DraftDrink[] = []
  const rejected: RejectedDrink[] = []
  const skipped = new Set<SkippedRequest>()
  const oat = fixedMilkAskedOat(input)
  for (const item of raw) {
    let d = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>
    let requests: unknown[] = Array.isArray(d.unsupported) ? d.unsupported : []
    // 모델이 오트를 무시했거나 오트 라떼로 바꿔 버려도 그대로 만들지 않는다
    if (d.menuId === 'oat_latte' && oat.ids.size > 0 && !oat.otherOat) d = { ...d, menuId: [...oat.ids][0] }
    if (oat.ids.has(d.menuId as string) && !requests.includes('milk_change')) requests = [...requests, 'milk_change']
    if (d.menuId === 'latte' && requests.includes('milk_change') && askedForOat.test(squash(input))) {
      d = { ...d, menuId: 'oat_latte' }
      requests = requests.filter((r) => r !== 'milk_change')
    }

    for (const r of skippableRequests) if (requests.includes(r)) skipped.add(r)
    const blocking = requests.find((r) => !skippableRequests.some((s) => s === r))
    const result =
      blocking !== undefined ? (rejectReasons.find((r) => r === blocking) ?? 'other') : validateDrink(d, input)

    if (typeof result === 'string') {
      const menu = menus.find((m) => m.id === d.menuId)
      // 있는 메뉴를 골라 놓고 '없는 메뉴'라고 하는 것은 틀린 말이라 사유를 바로잡는다
      const reason = menu && result === 'menu' ? (askedForOat.test(squash(input)) ? 'milk_change' : 'other') : result
      rejected.push({ ...(menu && { menuId: menu.id }), reason })
    } else {
      drinks.push(result)
    }
  }
  if (drinks.length === 0 && !withDesserts) return { reject: rejected[0].reason }
  return { drinks: fillSplit(drinks, input), rejected, skipped: [...skipped] }
}

export function isComplete(drink: DraftDrink): drink is DrinkOrder {
  return drink.temp !== undefined && drink.size !== undefined
}
