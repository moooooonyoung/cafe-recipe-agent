// 모델이 보낸 음료 목록을 검사한다. 모델의 말은 믿지 않고 여기를 통과한 것만 쓴다.
import { menus, type MenuId } from '../data/menus'
import type { ExtraShots, Menu, Size, Sweetness, Temperature } from '../data/types'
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
    ...(size && { size }),
    extraShots,
    sweetness,
    memos: list,
  }
}

// "라떼 ~ 오트로/오트밀크로"는 우유 변경이 아니라 오트 라떼 주문이다
const askedForOat = /(오트|오트밀크|오트우유)로/

// 음료마다 따로 검사한다. 안 되는 잔은 사유와 함께 빼고 나머지는 진행한다.
export function validateDrinks(raw: unknown, input: string): Validated {
  if (!Array.isArray(raw) || raw.length === 0) return { reject: 'not_order' }
  if (raw.length > MAX_DRINKS) return { reject: 'too_many' }

  const drinks: DraftDrink[] = []
  const rejected: RejectedDrink[] = []
  const skipped = new Set<SkippedRequest>()
  for (const item of raw) {
    let d = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>
    let requests: unknown[] = Array.isArray(d.unsupported) ? d.unsupported : []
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
      rejected.push({ ...(menu && result !== 'menu' && { menuId: menu.id }), reason: result })
    } else {
      drinks.push(result)
    }
  }
  if (drinks.length === 0) return { reject: rejected[0].reason }
  return { drinks, rejected, skipped: [...skipped] }
}

export function isComplete(drink: DraftDrink): drink is DrinkOrder {
  return drink.temp !== undefined && drink.size !== undefined
}
