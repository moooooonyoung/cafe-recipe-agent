// 주문 화면의 상태 전환(순수 함수). 화면은 결과를 보여주기만 한다.
import { getMenu } from '../data/menus'
import type { Stock } from '../data/stock'
import type { Size, Temperature } from '../data/types'
import { strings } from '../i18n'
import { completeDrink, lowStock } from './inventory'
import { markOfferHot } from './offerHot'
import type { DessertId } from '../data/desserts'
import type {
  AgentResult,
  DraftDessert,
  DraftDrink,
  DrinkOrder,
  RejectedDrink,
  RejectReason,
  SkippedRequest,
  TraceStep,
} from './order'
import { noDecisions, resolveOrder, type Decisions } from './substitution'

export type OrderItem = { drink: DrinkOrder; decisions: Decisions; done: boolean }

export type OrderDessert = DraftDessert & { done: boolean }

export type OrderNotice =
  | { kind: 'reject'; reason: RejectReason }
  | { kind: 'completed' }
  | { kind: 'cannot_complete' }
  | { kind: 'low_stock' }

export type OrderState = {
  drafts: DraftDrink[] // 되묻는 중인 잔
  items: OrderItem[] // 확정된 주문
  desserts: OrderDessert[]
  skipped: SkippedRequest[]
  rejected: RejectedDrink[] // 지원하지 않아 뺀 잔
  trace: TraceStep[]
  notice?: OrderNotice
  input?: string // 마지막으로 해석한 문장(손님이 뭐라고 했는지 다시 볼 수 있게)
  takeout: boolean // 주문 전체의 매장/포장
  number: number // 주문번호(1~99). 0이면 아직 주문이 없었다
}

// 모두 완성했으면 손님을 부르는 말
export function callMessage(state: OrderState): string | undefined {
  const empty = state.items.length + state.desserts.length === 0
  if (empty || hasOpenOrder(state)) return undefined
  const number = String(state.number).padStart(2, '0')
  return state.items.length > 0 ? strings.order.callDrink(number) : strings.order.callOther(number)
}

export const emptyOrder: OrderState = {
  drafts: [],
  items: [],
  desserts: [],
  skipped: [],
  rejected: [],
  trace: [],
  takeout: false,
  number: 0,
}

// 아직 만들거나 꺼내지 않은 것의 수(되묻는 중인 잔은 빼고)
export const pendingCount = (state: OrderState) =>
  state.items.filter((item) => !item.done).length +
  state.desserts.filter((d) => !d.done).reduce((sum, d) => sum + d.count, 0)

// 확인할 것이 남은 잔이나 아직 만들지 않은 것이 있다
export const hasOpenOrder = (state: OrderState) => state.drafts.length > 0 || pendingCount(state) > 0

// 디저트 count개를 꺼낸다. 남은 개수가 모자라면 undefined.
export function takeDessert(stock: Stock, id: DessertId, count: number): Stock | undefined {
  return stock[id] >= count ? { ...stock, [id]: stock[id] - count } : undefined
}

// 케이크 종류를 고른다. null이면 그 항목을 뺀다.
export function answerDessert(state: OrderState, index: number, id: DessertId | null): OrderState {
  const desserts = state.desserts.flatMap((d, i) => (i !== index ? [d] : id ? [{ ...d, dessertId: id }] : []))
  return { ...state, desserts }
}

// 얼음 메모는 HOT에 붙지 않는다
function toHot<T extends DraftDrink>(input: T): T {
  const { confirmTemp: _, ...drink } = input
  return { ...(drink as T), temp: 'hot', memos: drink.memos.filter((m) => m !== 'less_ice' && m !== 'more_ice') }
}

// 확정한 뒤에 얼음이 떨어진 잔: 직원이 손님에게 확인하고 HOT으로 바꾼다. 대체 결정은 처음부터 다시 한다.
export function switchToHot(state: OrderState, index: number): OrderState {
  const items = state.items.map((item, i) =>
    i === index ? { ...item, drink: toHot(item.drink), decisions: noDecisions } : item,
  )
  return { ...state, items }
}

// 되물을 것이 없으면 확정된 주문으로 옮긴다
export function settle(state: OrderState, stock: Stock): OrderState {
  const drafts = markOfferHot(state.drafts, stock)
  if (drafts.length === 0 || !drafts.every((d) => d.temp && d.size && !d.offerHot)) return state
  const items = (drafts as DrinkOrder[]).map((drink) => ({ drink, decisions: noDecisions, done: false }))
  return { ...state, drafts: [], items }
}

// 남은 잔을 모두 완료한다. 확인할 것이 남았거나, 대체를 정하지 않았거나 만들 수 없는 잔이 있으면
// 하나도 차감하지 않는다.
export function completeAll(state: OrderState, stock: Stock): { state: OrderState; stock: Stock } | undefined {
  if (state.drafts.length > 0) return undefined
  let left = stock
  for (const item of state.items) {
    if (item.done) continue
    const lines = resolveOrder(getMenu(item.drink.menuId), item.drink, left, item.decisions)
    const next = completeDrink(left, lines)
    if (!next) return undefined
    left = next
  }
  for (const dessert of state.desserts) {
    if (dessert.done) continue
    const next = dessert.dessertId && takeDessert(left, dessert.dessertId, dessert.count)
    if (!next) return undefined
    left = next
  }
  const done = <T,>(list: T[]) => list.map((entry) => ({ ...entry, done: true }))
  return { state: { ...state, items: done(state.items), desserts: done(state.desserts) }, stock: left }
}

// 에이전트 결과를 화면 상태에 반영한다. 재고가 바뀌면 stock에 새 재고를 담는다.
export function receive(state: OrderState, result: AgentResult, stock: Stock): { state: OrderState; stock?: Stock } {
  const trace = result.trace
  const skipped = 'skipped' in result ? (result.skipped ?? []) : []

  switch (result.kind) {
    case 'order':
    case 'ask':
      // 새 주문이 이전 주문을 대신한다
      return {
        state: settle(
          {
            ...emptyOrder,
            drafts: result.drinks,
            desserts: (result.desserts ?? []).map((d) => ({ ...d, done: false })),
            skipped,
            rejected: result.rejected ?? [],
            takeout: result.takeout ?? false,
            number: (state.number % 99) + 1,
            trace,
          },
          stock,
        ),
      }
    case 'reject':
      // 거부와 부족 재료 질문은 진행 중인 주문을 지우지 않는다
      return { state: { ...state, trace, notice: { kind: 'reject', reason: result.reason } } }
    case 'low_stock':
      return { state: { ...state, trace, notice: { kind: 'low_stock' } } }
    case 'complete': {
      const done = completeAll(state, stock)
      if (!done) return { state: { ...state, trace, notice: { kind: 'cannot_complete' } } }
      const flagged: TraceStep = { tool: 'flag_low_stock', ingredients: lowStock(done.stock) }
      return {
        state: { ...done.state, trace: [...trace, flagged], notice: { kind: 'completed' } },
        stock: done.stock,
      }
    }
  }
}

export type Answer = { temp: Temperature } | { size: Size } | { acceptHot: true } | { remove: true }

// 되묻기 버튼의 답을 한 잔에 반영한다(모델을 다시 부르지 않는다)
export function answer(state: OrderState, index: number, reply: Answer, stock: Stock): OrderState {
  const drafts = state.drafts.flatMap((drink, i) => {
    if (i !== index) return [drink]
    if ('remove' in reply) return []
    if ('size' in reply) return [{ ...drink, size: reply.size }]
    if ('temp' in reply && reply.temp === 'ice') {
      const { confirmTemp: _, ...rest } = drink
      return [{ ...rest, temp: reply.temp }]
    }
    return [toHot(drink)]
  })
  return settle({ ...state, drafts }, stock)
}
