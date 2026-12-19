import type { Stock } from '../data/stock'
import { ingredientNames, strings } from '../i18n'
import { lowStock } from '../logic/inventory'
import { stockUnit } from '../logic/stockUnit'

// 기준선 이하인 재료를 한 줄로 알린다. 없으면 아무것도 그리지 않는다.
export default function LowStockLine({ stock }: { stock: Stock }) {
  const low = lowStock(stock)
  if (low.length === 0) return null
  const list = low.map((id) => `${ingredientNames[id]} ${stock[id]}${stockUnit(id)}`).join(', ')
  return (
    <p className="low-stock" role="status">
      <span className="low-stock__text">{strings.lowStock(list)}</span>
    </p>
  )
}
