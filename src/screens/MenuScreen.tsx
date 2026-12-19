import { dessertIds, type DessertId } from '../data/desserts'
import { categoryOrder, menus, type MenuId } from '../data/menus'
import type { Stock } from '../data/stock'
import type { Temperature } from '../data/types'
import { ingredientNames, menuText, strings } from '../i18n'
import { orderLines } from '../logic/recipe'
import { initialOptions, menuStatus, unavailableTemps } from '../logic/status'
import Cup from './Cup'
import LowStockLine from './LowStockLine'
import './MenuScreen.css'

type Props = {
  stock: Stock
  onOpenStock: () => void
  onOpenOrder: () => void
  pendingCount: number // 아직 완성하지 않은 주문 잔 수
  onSelect: (menuId: MenuId) => void
  onDessert: (id: DessertId) => void
}

const t = strings.menu
const tempOrder: readonly Temperature[] = ['ice', 'hot']

export default function MenuScreen(props: Props) {
  const { stock, onOpenStock, onOpenOrder, pendingCount, onSelect, onDessert } = props
  return (
    <main className="menu">
      <header className="menu__header">
        <h1 className="menu__title">{strings.appTitle}</h1>
        <LowStockLine stock={stock} />
        <button type="button" className="btn btn--primary" onClick={onOpenOrder}>
          {pendingCount > 0 ? strings.order.openPending(pendingCount) : strings.order.open}
        </button>
        <button type="button" className="btn" onClick={onOpenStock}>
          {t.openStock}
        </button>
      </header>

      <div className="menu__groups">
        {categoryOrder.map((category) => (
          <section key={category} className="slip" aria-labelledby={`menu-group-${category}`}>
            <h2 className="menu-group__title" id={`menu-group-${category}`}>
              {t.category[category]}
            </h2>
            <ul className="menu-group__list">
              {menus
                .filter((menu) => menu.category === category)
                .map((menu) => {
                  const temps: readonly Temperature[] = menu.temps
                  // 정상 / 대체 필요 / 제조 불가는 재고가 바뀔 때마다 다시 계산한다
                  const { status, reasons = [] } = menuStatus(menu, stock)
                  const offTemps = unavailableTemps(menu, stock)

                  // 작은 컵 그림은 지금 만들 수 있는 기본 옵션 기준
                  const options = initialOptions(menu, stock)

                  // 카드 안은 button 안에 들어갈 수 있는 요소(span, svg)만 쓴다
                  const content = (
                    <>
                      <span className="menu-card__main">
                        <Cup menuId={menu.id} options={options} lines={orderLines(menu, options)} mini />
                        <span className="menu-card__name">{menuText[menu.id].name}</span>
                        <span className="menu-card__temps">
                          {tempOrder
                            .filter((temp) => temps.includes(temp))
                            .map((temp) => (
                              // 안 되는 온도는 흐리게 + 취소선: 색을 못 봐도 알 수 있다
                              <span key={temp} className={`temp temp--${temp}${offTemps.includes(temp) ? ' temp--off' : ''}`}>
                                {strings.temp[temp]}
                                {offTemps.includes(temp) && <span className="visually-hidden"> {t.tempOff}</span>}
                              </span>
                            ))}
                        </span>
                      </span>
                      {status !== 'ok' && (
                        <span className={status === 'blocked' ? 'badge badge--danger' : 'badge badge--sub'}>
                          <span className="badge__label">{status === 'blocked' ? t.blocked : t.substitute}</span>
                          {reasons.map((line) => (
                            <span key={line} className="badge__line">
                              {line}
                            </span>
                          ))}
                        </span>
                      )}
                    </>
                  )

                  return (
                    <li key={menu.id}>
                      {status === 'blocked' ? (
                        // 제조 불가 카드는 누를 수 없다
                        <div className="menu-card menu-card--blocked" aria-disabled="true">
                          {content}
                        </div>
                      ) : (
                        <button
                          type="button"
                          className={`menu-card menu-card--${status}`}
                          onClick={() => onSelect(menu.id)}
                        >
                          {content}
                        </button>
                      )}
                    </li>
                  )
                })}
            </ul>
          </section>
        ))}
        <section className="slip" aria-labelledby="menu-group-dessert">
          <h2 className="menu-group__title" id="menu-group-dessert">
            {strings.dessert.title}
          </h2>
          <ul className="menu-group__list">
            {dessertIds.map((id) => {
              const content = (
                <>
                  <span className="menu-card__main">
                    <span className="menu-card__name">{ingredientNames[id]}</span>
                  </span>
                  {stock[id] === 0 && (
                    <span className="badge badge--danger">
                      <span className="badge__label">{strings.stock.soldOut}</span>
                    </span>
                  )}
                </>
              )
              return (
                <li key={id}>
                  {stock[id] === 0 ? (
                    <div className="menu-card menu-card--blocked" aria-disabled="true">
                      {content}
                    </div>
                  ) : (
                    <button type="button" className="menu-card menu-card--ok" onClick={() => onDessert(id)}>
                      {content}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </main>
  )
}
