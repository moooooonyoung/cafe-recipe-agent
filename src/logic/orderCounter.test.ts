import { describe, expect, it } from 'vitest'
import { dayOf, lastNumber, loadCounter, saveCounter } from './orderCounter'
import type { Store } from './stockStorage'

function memoryStore(initial?: string): Store {
  let value = initial ?? null
  return { getItem: () => value, setItem: (_, next) => void (value = next) }
}

describe('주문번호 날짜', () => {
  it('같은 날에는 마지막 번호를 이어 간다', () => {
    expect(lastNumber({ day: '2026-12-19', number: 7 }, '2026-12-19')).toBe(7)
  })

  it('날짜가 바뀌면 0부터 다시 시작해서 다음 주문이 1번이다', () => {
    expect(lastNumber({ day: '2026-12-19', number: 7 }, '2026-12-20')).toBe(0)
  })

  it('날짜는 매장 시계(현지 시간) 기준이다', () => {
    expect(dayOf(new Date(2026, 11, 19, 23, 59))).toBe('2026-12-19')
    expect(dayOf(new Date(2026, 11, 20, 0, 0))).toBe('2026-12-20')
    expect(dayOf(new Date(2027, 0, 5, 9, 0))).toBe('2027-01-05')
  })

  it('저장한 번호와 날짜를 다시 읽는다', () => {
    const store = memoryStore()
    saveCounter(store, { day: '2026-12-19', number: 12 })

    expect(loadCounter(store)).toEqual({ day: '2026-12-19', number: 12 })
  })

  it.each([undefined, '7', '{', '{"day":"2026-12-19","number":100}', '{"number":3}'])(
    '저장된 값이 없거나 날짜를 알 수 없으면 처음부터 시작한다: %s',
    (saved) => {
      expect(loadCounter(memoryStore(saved))).toEqual({ day: '', number: 0 })
    },
  )
})
