import { useState } from 'react'
import type { Stock } from './data/stock'
import type { AgentResult } from './logic/order'
import { emptyOrder, hasOpenOrder, receive, type OrderState } from './logic/orderFlow'
import { browserStore } from './logic/stockStorage'

const NUMBER_KEY = 'cafe-recipe-agent:order-no'

// 저장소를 못 쓰면 번호는 새로고침 때 1부터 다시 시작한다
function loadNumber(): number {
  const saved = Number(browserStore().getItem(NUMBER_KEY))
  return Number.isInteger(saved) && saved >= 0 && saved <= 99 ? saved : 0
}

function saveNumber(number: number) {
  try {
    browserStore().setItem(NUMBER_KEY, String(number))
  } catch {
    // 저장에 실패해도 화면은 계속 쓸 수 있다
  }
}

// 주문 상태. 새로고침하면 사라진다(재고와 주문번호만 저장한다).
export function useOrder(stock: Stock, replaceStock: (next: Stock) => void) {
  const [order, setOrder] = useState<OrderState>(() => ({ ...emptyOrder, number: loadNumber() }))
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
      saveNumber(next.state.number)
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
