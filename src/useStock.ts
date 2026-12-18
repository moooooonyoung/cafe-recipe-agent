import { useState } from 'react'
import type { IngredientId } from './data/ingredients'
import type { Stock } from './data/stock'
import { resetStock, setServings } from './logic/stock'
import { browserStore, loadStock, saveStock } from './logic/stockStorage'

// 재고 상태. 바꿀 때마다 localStorage에 저장하고, 처음 열 때 저장된 재고를 읽는다.
export function useStock() {
  const [stock, setStock] = useState<Stock>(() => loadStock(browserStore()))

  function update(next: Stock) {
    setStock(next)
    saveStock(browserStore(), next)
  }

  return {
    stock,
    set: (id: IngredientId, servings: number) => update(setServings(stock, id, servings)),
    reset: () => update(resetStock()),
    replace: update, // 음료를 완성해 여러 재료가 한꺼번에 바뀔 때
  }
}
