import { useState } from 'react'
import type { Stock } from './data/stock'
import type { AgentResult } from './logic/order'
import { emptyOrder, hasOpenOrder, receive, type OrderState } from './logic/orderFlow'

// 주문 상태. 새로고침하면 사라진다(재고만 저장한다).
export function useOrder(stock: Stock, replaceStock: (next: Stock) => void) {
  const [order, setOrder] = useState<OrderState>(emptyOrder)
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
      const next = receive(order, result, stock)
      setOrder({ ...next.state, input: text })
      if (next.stock) replaceStock(next.stock)
      return true
    } catch {
      setFailed(true)
      return false
    } finally {
      setLoading(false)
    }
  }

  return { order, setOrder, submit, loading, failed }
}
