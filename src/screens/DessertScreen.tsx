import type { DessertId } from '../data/desserts'
import type { Stock } from '../data/stock'
import { ingredientNames, strings } from '../i18n'
import './OrderScreen.css'
import PlaceToggle from './PlaceToggle'

type Props = {
  dessertId: DessertId
  count: number
  stock: Stock
  takeout?: boolean
  onTakeout?: (takeout: boolean) => void // 메뉴에서 열었을 때만 여기서 고른다
  backLabel: string
  onBack: () => void
  onComplete: () => void
}

const t = strings.dessert

// 디저트는 레시피가 없다. 무엇을 몇 개 꺼낼지만 보여주고, 누르면 재고를 차감한다.
export default function DessertScreen(props: Props) {
  const { dessertId, count, stock, takeout, onTakeout, backLabel, onBack, onComplete } = props
  const short = stock[dessertId] < count
  return (
    <main className="order">
      <header className="order__header">
        <button type="button" className="btn" onClick={onBack}>
          {backLabel}
        </button>
        <h1 className="order__title">{t.title}</h1>
      </header>
      <section className="drink order__dessert">
        <span className="drink__name">
          {ingredientNames[dessertId]}
          <span>{t.count(count)}</span>
          {takeout && <span className="memo">{strings.order.place.takeout}</span>}
        </span>
        <p>{t.guide}</p>
        {onTakeout && <PlaceToggle takeout={!!takeout} onChange={onTakeout} />}
        <p className={short ? 'badge badge--danger' : undefined}>{short ? t.short : t.left(stock[dessertId])}</p>
        <button type="button" className="btn btn--primary" disabled={short} onClick={onComplete}>
          {t.complete}
        </button>
      </section>
    </main>
  )
}
