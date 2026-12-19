import { useState } from 'react'
import type { IngredientId } from '../data/ingredients'
import { MAX_SERVINGS, defaultStock, type Stock } from '../data/stock'
import { stockUnit } from '../logic/stockUnit'
import { ingredientNames, strings } from '../i18n'
import { lowStock } from '../logic/inventory'
import { stockListIds } from '../logic/stock'
import './StockScreen.css'

type Props = {
  stock: Stock
  onChange: (id: IngredientId, servings: number) => void
  onReset: () => void
  numberUsed: boolean // 오늘 붙인 주문번호가 있다
  onResetNumber: () => void
  onBack: () => void
}

// 재고 화면에 보이는 재료: 항상 있는 재료(물)는 빼고, 이름 순(한국어는 ㄱㄴㄷ순)
const items = stockListIds()

const t = strings.stock

export default function StockScreen({ stock, onChange, onReset, numberUsed, onResetNumber, onBack }: Props) {
  // 초기화는 실수로 누르기 쉬워서 한 번 더 묻는다
  const [asking, setAsking] = useState(false)
  const [askingNumber, setAskingNumber] = useState(false)

  const low = new Set(lowStock(stock))
  const soldOutCount = items.filter((id) => stock[id] === 0).length
  const lowCount = items.filter((id) => stock[id] > 0 && low.has(id)).length
  const isDefault = items.every((id) => stock[id] === defaultStock[id])

  return (
    <main className="stock">
      <header className="stock__header">
        <button type="button" className="btn" onClick={onBack}>
          {t.back}
        </button>

        <div className="stock__heading">
          <h1 className="stock__title">{t.title}</h1>
          <p className="stock__hint">{t.hint}</p>
        </div>

        <p className={soldOutCount > 0 ? 'stock__summary stock__summary--warn' : 'stock__summary'} aria-live="polite">
          {t.summary(soldOutCount, lowCount)}
        </p>

        <div className="stock__reset">
          {askingNumber ? (
            <>
              <span className="stock__ask">{t.numberResetAsk}</span>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  onResetNumber()
                  setAskingNumber(false)
                }}
              >
                {t.numberReset}
              </button>
              <button type="button" className="btn" onClick={() => setAskingNumber(false)}>
                {t.resetCancel}
              </button>
            </>
          ) : (
            <button type="button" className="btn" disabled={!numberUsed} onClick={() => setAskingNumber(true)}>
              {t.numberReset}
            </button>
          )}
        </div>

        <div className="stock__reset">
          {asking && !isDefault ? (
            <>
              <span className="stock__ask">{t.resetAsk}</span>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  onReset()
                  setAsking(false)
                }}
              >
                {t.reset}
              </button>
              <button type="button" className="btn" onClick={() => setAsking(false)}>
                {t.resetCancel}
              </button>
            </>
          ) : (
            <button type="button" className="btn" disabled={isDefault} onClick={() => setAsking(true)}>
              {t.reset}
            </button>
          )}
        </div>
      </header>

      <ul className="stock__grid">
        {items.map((id) => {
          const servings = stock[id]
          const out = servings === 0
          const name = ingredientNames[id]
          const unit = stockUnit(id)
          const tone = out ? 'stock-item--out' : low.has(id) ? 'stock-item--low' : ''
          return (
            <li key={id} className={`stock-item ${tone}`}>
              <span className="stock-item__name">{name}</span>
              {/* 색만으로 구분하지 않도록 기호와 글자를 함께 쓴다 */}
              <span className="stock-item__state">
                {out ? `✕ ${t.soldOut}` : low.has(id) ? `⚠ ${t.low(servings + unit)}` : servings + unit}
              </span>
              <div className="stock-item__actions">
                <button
                  type="button"
                  className="btn"
                  aria-label={t.decrease(name, unit)}
                  disabled={out}
                  onClick={() => onChange(id, servings - 1)}
                >
                  −
                </button>
                <button
                  type="button"
                  className="btn"
                  aria-label={t.increase(name, unit)}
                  disabled={servings === MAX_SERVINGS}
                  onClick={() => onChange(id, servings + 1)}
                >
                  +
                </button>
                {/* 한 번에 품절로, 품절이면 한 번에 기본 잔 수로 채운다 */}
                <button type="button" className="btn" onClick={() => onChange(id, out ? defaultStock[id] : 0)}>
                  {out ? t.refill : t.soldOut}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
