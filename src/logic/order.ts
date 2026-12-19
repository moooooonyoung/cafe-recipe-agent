// 에이전트(서버)와 화면이 같이 쓰는 주문의 모양. 양(g·ml)은 여기에 없다: 화면이 데이터에서 계산한다.
import type { DessertId } from '../data/desserts'
import type { IngredientId } from '../data/ingredients'
import type { MenuId } from '../data/menus'
import type { ExtraShots, Size, Sweetness, Temperature } from '../data/types'
import type { Status } from './status'

// 요청 메모: 레시피 수치와 재고 차감은 바꾸지 않고 가이드에 표시만 한다
export const memos = ['less_ice', 'more_ice', 'light', 'strong'] as const
export type Memo = (typeof memos)[number]

// 음료 1잔. 온도·사이즈를 말하지 않았으면 비어 있고, 화면에서 버튼으로 채운다.
export type DraftDrink = {
  menuId: MenuId
  temp?: Temperature
  size?: Size
  extraShots: ExtraShots
  sweetness: Sweetness
  memos: Memo[]
  // 얼음이 없어 ICE로는 못 만들지만 HOT은 되는 잔. 직원이 손님에게 묻기 전에는 바꾸지 않는다.
  offerHot?: true
  // 말한 온도가 서로 다를 때("아아 따뜻하게"): 정하지 않고 이 온도로 드릴지 확인한다
  confirmTemp?: Temperature
}

export type DrinkOrder = DraftDrink & { temp: Temperature; size: Size }

// 지원하지 않는 요청의 종류. 화면 문구는 i18n에서 고른다.
export const rejectReasons = ['decaf', 'milk_change', 'menu', 'option', 'too_many', 'not_order', 'other'] as const
// 'no_order'는 모델이 고르는 것이 아니라, 완료할 주문이 없을 때 코드가 붙인다
export type RejectReason = (typeof rejectReasons)[number] | 'no_order'

// 그 요청만 빼고 음료는 만드는 것. 직원에게 지원하지 않는다고 알린다.
export const skippableRequests = ['whip'] as const
export type SkippedRequest = (typeof skippableRequests)[number]

// 지원하지 않아 뺀 잔. 메뉴를 알 수 없으면 menuId가 없다.
export type RejectedDrink = { menuId?: MenuId; reason: RejectReason }

// 케이크 종류를 말하지 않았으면 dessertId가 없다(되묻는다)
export type DraftDessert = { dessertId?: DessertId; count: number }

// 주문에 함께 알리는 것
export type OrderExtras = {
  skipped?: SkippedRequest[]
  rejected?: RejectedDrink[]
  takeout?: true
  desserts?: DraftDessert[]
}

// 에이전트 작업 기록 한 줄. 'check'는 모델이 부른 도구가 아니라 코드의 안전장치가 내린 판단이다.
// 되물어야 하는 항목
export type MissingItem = 'temp' | 'size' | 'dessert'

export type TraceStep =
  | { tool: 'search_menu'; menuIds: MenuId[] }
  | { tool: 'check_stock'; menuId: MenuId; status: Status; soldOut: IngredientId[]; servings?: number }
  | { tool: 'find_substitute'; ingredient: IngredientId; substitute?: IngredientId }
  | { tool: 'ask_staff'; missing: MissingItem[] }
  | { tool: 'complete_order' }
  | { tool: 'flag_low_stock'; ingredients: IngredientId[] }
  | { tool: 'check'; result: 'ask'; missing: MissingItem[] }
  | { tool: 'check'; result: 'offer_hot' | 'reject' }

export type AgentOutcome =
  | ({ kind: 'order'; drinks: DrinkOrder[] } & OrderExtras)
  | ({ kind: 'ask'; drinks: DraftDrink[] } & OrderExtras)
  | { kind: 'complete' }
  | { kind: 'low_stock' }
  | { kind: 'reject'; reason: RejectReason }

export type AgentResult = AgentOutcome & { trace: TraceStep[] }
