// 주문번호는 날짜가 바뀌면 1번부터 다시 시작한다. 마지막 번호와 그 번호를 쓴 날짜를 함께 저장한다.
import type { Store } from './stockStorage'

export const COUNTER_KEY = 'cafe-recipe-agent:order-no'

export type Counter = { day: string; number: number }

const newCounter: Counter = { day: '', number: 0 }

// 매장 시계(현지 시간) 기준의 날짜
export function dayOf(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

// 오늘 마지막으로 쓴 번호. 다른 날에 쓴 번호는 버린다.
export const lastNumber = (counter: Counter, today: string): number => (counter.day === today ? counter.number : 0)

// 저장된 값이 깨졌거나 예전 형식(번호만)이면 처음부터 시작한다
export function loadCounter(store: Store): Counter {
  try {
    const saved = JSON.parse(store.getItem(COUNTER_KEY) ?? 'null') as Partial<Counter> | null
    const { day, number } = saved ?? {}
    const valid = typeof day === 'string' && typeof number === 'number' && Number.isInteger(number) && number >= 0
    return valid && number <= 99 ? { day, number } : newCounter
  } catch {
    return newCounter
  }
}

export function saveCounter(store: Store, counter: Counter): void {
  try {
    store.setItem(COUNTER_KEY, JSON.stringify(counter))
  } catch {
    // 저장에 실패해도 화면은 계속 쓸 수 있다
  }
}
