import { useState } from 'react'
import type { Stock } from './data/stock'
import type { AgentResult } from './logic/order'
import { dayOf, lastNumber, loadCounter, saveCounter, type Counter } from './logic/orderCounter'
import { emptyOrder, hasOpenOrder, receive, type OrderState } from './logic/orderFlow'
import { browserStore } from './logic/stockStorage'

// 주문 상태. 새로고침하면 사라진다(재고와 주문번호만 저장한다).
export function useOrder(stock: Stock, replaceStock: (next: Stock) => void) {
  const [order, setOrder] = useState<OrderState>(emptyOrder)
  // 마지막 주문번호. 화면에 열린 주문의 번호(order.number)와 따로 두어야 초기화해도 그 주문의 번호는 남는다
  const [counter, setCounter] = useState(() => loadCounter(browserStore()))
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  // 성공하면 true(입력창을 비운다)
  async function submit(text: string): Promise<boolean> {
    setLoading(true)
    setFailed(false)
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text, stock, hasOrder: hasOpenOrder(order) }),
        signal: AbortSignal.timeout(30_000),
      })
      if (!response.ok) throw new Error(`agent ${response.status}`)
      const result = (await response.json()) as AgentResult
      // 응답을 기다리는 동안에는 이 화면의 다른 조작이 막혀 있어서 order와 stock은 그대로다
      // 새 주문이면 오늘의 마지막 번호에서 이어 붙인다(날짜가 바뀌었으면 1번)
      const isNew = result.kind === 'order' || result.kind === 'ask'
      const today = dayOf(new Date())
      const next = receive(isNew ? { ...order, number: lastNumber(counter, today) } : order, result, stock)
      setOrder({ ...next.state, input: text })
      if (isNew) updateCounter({ day: today, number: next.state.number })
      if (next.stock) replaceStock(next.stock)
      return true
    } catch {
      setFailed(true)
      return false
    } finally {
      setLoading(false)
    }
  }

  function updateCounter(next: Counter) {
    setCounter(next)
    saveCounter(browserStore(), next)
  }

  // 다음 주문이 1번이 된다
  const resetNumber = () => updateCounter({ day: dayOf(new Date()), number: 0 })
  const numberUsed = lastNumber(counter, dayOf(new Date())) > 0

  return { order, setOrder, submit, loading, failed, resetNumber, numberUsed }
}
