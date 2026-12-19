import { useState } from 'react'
import { dessertIds, type DessertId } from '../data/desserts'
import { getMenu } from '../data/menus'
import type { Stock } from '../data/stock'
import type { Temperature } from '../data/types'
import { ingredientNames, menuText, strings } from '../i18n'
import { planDrinks } from '../logic/inventory'
import { markOfferHot } from '../logic/offerHot'
import type { DraftDrink, TraceStep } from '../logic/order'
import { callMessage, type Answer, type OrderNotice, type OrderState } from '../logic/orderFlow'
import { blockedReason, statusOf, substituteReasons } from '../logic/status'
import { stockNotes } from '../logic/stockNotes'
import { drinkDetails } from '../logic/summary'
import { traceText } from '../logic/traceText'
import LowStockLine from './LowStockLine'
import PlaceToggle from './PlaceToggle'
import './OrderScreen.css'

type Props = {
  order: OrderState
  stock: Stock
  loading: boolean
  failed: boolean
  onSubmit: (text: string) => Promise<boolean>
  onAnswer: (index: number, reply: Answer) => void
  onMake: (index: number) => void
  onTakeout: (takeout: boolean) => void
  onDessert: (index: number, id: DessertId | null) => void
  onTake: (index: number) => void
  onBack: () => void
}

const t = strings.order
const tempOrder: readonly Temperature[] = ['ice', 'hot']

export default function OrderScreen(props: Props) {
  const { order, stock, loading, failed, onSubmit, onAnswer, onMake, onTakeout, onBack } = props
  const [text, setText] = useState('')

  return (
    <main className="order">
      <header className="order__header">
        {/* 응답을 기다리는 동안에는 화면을 벗어나지 않는다 */}
        <button type="button" className="btn" onClick={onBack} disabled={loading}>
          {t.back}
        </button>
        <h1 className="order__title">{t.title}</h1>
        <LowStockLine stock={stock} />
      </header>

      <div className="order__body">
        <div className="order__main">
          <form
            className="order__form"
            onSubmit={async (event) => {
              event.preventDefault()
              if (text.trim() && !loading && (await onSubmit(text.trim()))) setText('')
            }}
          >
            <input
              className="order__input"
              aria-label={t.label}
              placeholder={t.placeholder}
              value={text}
              maxLength={200}
              enterKeyHint="send"
              onChange={(event) => setText(event.target.value)}
            />
            <button type="submit" className="btn btn--primary" disabled={loading || !text.trim()}>
              {loading ? t.loading : t.submit}
            </button>
          </form>

          {failed && (
            <div className="order__failed" role="alert">
              <p className="badge badge--danger">{t.error}</p>
              <button type="button" className="btn" onClick={onBack}>
                {t.useMenu}
              </button>
            </div>
          )}
          {callMessage(order) && (
            <p className="order__call" role="status">
              {callMessage(order)}
            </p>
          )}

          {/* 주문표: 영수증처럼 번호를 크게, 음료는 한 줄씩 */}
          {(order.input || order.notice || order.drafts.length + order.items.length + order.desserts.length > 0) && (
          <article className="slip order__slip">
          {order.number > 0 && (order.drafts.length > 0 || order.items.length > 0 || order.desserts.length > 0) && (
            <p className="order__number">{t.number(order.number)}</p>
          )}
          {order.input && <p className="order__said">{t.input(order.input)}</p>}
          {order.notice && <Notice notice={order.notice} />}
          {/* 안 되는 잔만 알리고 나머지는 아래에 진행한다 */}
          {order.rejected.map(({ menuId, reason }, i) => (
            <p key={i} className="badge badge--danger" role="alert">
              {t.rejectedDrink(menuId ? menuText[menuId].name : t.unknownDrink, t.reject[reason])}
            </p>
          ))}
          {order.skipped.map((request) => (
            <p key={request} className="badge badge--info" role="status">
              {t.skipped[request]}
            </p>
          ))}

          {/* 주문마다 매장/포장 */}
          {(order.drafts.length > 0 || order.items.length > 0 || order.desserts.length > 0) && (
            <PlaceToggle takeout={order.takeout} onChange={onTakeout} />
          )}

          {order.drafts.length > 0 && <Questions drafts={order.drafts} stock={stock} onAnswer={onAnswer} />}
          {order.items.length > 0 && <DrinkList order={order} stock={stock} disabled={loading} onMake={onMake} />}
          {order.desserts.length > 0 && <DessertList {...props} />}
          </article>
          )}
        </div>

        <TracePanel trace={order.trace} />
      </div>
    </main>
  )
}

function Notice({ notice }: { notice: OrderNotice }) {
  if (notice.kind === 'low_stock') return null // 부족 목록은 화면 위에 항상 보인다
  const message =
    notice.kind === 'reject' ? t.reject[notice.reason] : notice.kind === 'completed' ? t.completed : t.cannotComplete
  return (
    <p className="badge badge--info" role="alert">
      {message}
    </p>
  )
}

// 빠진 온도·사이즈와 HOT 제안을 버튼으로 묻는다
function Questions({ drafts, stock, onAnswer }: { drafts: DraftDrink[]; stock: Stock; onAnswer: Props['onAnswer'] }) {
  return (
    <section aria-labelledby="order-ask">
      <h2 className="order__heading" id="order-ask">
        {t.askTitle}
      </h2>
      <ul className="order__list">
        {markOfferHot(drafts, stock).map((drink, index) => {
          const menu = getMenu(drink.menuId)
          const note = stockNotes(drink, stock)
          return (
            <li key={index} className="drink">
              <DrinkName drink={drink} />
              {note?.lines.map((line) => (
                <span key={line} className={note.blocked ? 'badge badge--danger' : 'badge badge--sub'}>
                  {note.blocked ? `${strings.menu.blocked} · ${line}` : line}
                </span>
              ))}
              {!drink.temp && drink.confirmTemp && (
                <Question label={t.confirmTemp[drink.confirmTemp]}>
                  {[drink.confirmTemp, drink.confirmTemp === 'hot' ? ('ice' as const) : ('hot' as const)].map((temp) => (
                    <button key={temp} type="button" className={`btn temp--${temp}`} onClick={() => onAnswer(index, { temp })}>
                      {temp === drink.confirmTemp ? t.yesTemp[temp] : t.noTemp[temp]}
                    </button>
                  ))}
                </Question>
              )}
              {!drink.temp && !drink.confirmTemp && (
                <Question label={t.askTemp}>
                  {tempOrder
                    .filter((temp) => menu.temps.includes(temp))
                    .map((temp) => (
                      <button key={temp} type="button" className={`btn temp--${temp}`} onClick={() => onAnswer(index, { temp })}>
                        {strings.temp[temp]}
                      </button>
                    ))}
                </Question>
              )}
              {!drink.size && (
                <Question label={t.askSize}>
                  {(['regular', 'large'] as const).map((size) => (
                    <button key={size} type="button" className="btn" onClick={() => onAnswer(index, { size })}>
                      {strings.size[size]}
                    </button>
                  ))}
                </Question>
              )}
              {drink.offerHot && (
                <Question label={t.offerHot}>
                  <button type="button" className="btn temp--hot" onClick={() => onAnswer(index, { acceptHot: true })}>
                    {t.acceptHot}
                  </button>
                  <button type="button" className="btn" onClick={() => onAnswer(index, { remove: true })}>
                    {t.removeDrink}
                  </button>
                </Question>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// 첫 줄은 메뉴 이름·온도·사이즈, 그 아래 작게 샷·당도·메모·포장. 같은 음료가 여러 잔이어도 구분된다.
function DrinkName({ drink, takeout }: { drink: DraftDrink; takeout?: boolean }) {
  const details = drinkDetails(drink)
  const options = details.slice(drink.size ? 1 : 0)
  const firstMemo = options.length - drink.memos.length
  return (
    <>
      <span className="drink__name">
        {menuText[drink.menuId].name}
        {drink.temp && <span className={`temp temp--${drink.temp}`}>{strings.temp[drink.temp]}</span>}
        {drink.size && <span>{details[0]}</span>}
      </span>
      {(options.length > 0 || takeout) && (
        <span className="drink__options">
          {options.map((part, i) => (
            <span key={part} className={i < firstMemo ? undefined : 'memo'}>
              {part}
            </span>
          ))}
          {takeout && <span className="memo">{t.place.takeout}</span>}
        </span>
      )}
    </>
  )
}

function Question({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="drink__question">
      <span className="drink__ask">{label}</span>
      {children}
    </div>
  )
}

type ListProps = { order: OrderState; stock: Stock; disabled: boolean; onMake: (index: number) => void }

function DrinkList({ order, stock, disabled, onMake }: ListProps) {
  // 남은 잔을 순서대로 가상 차감해서, 중간에 재료가 떨어지는 잔을 표시한다
  const pending = order.items.filter((item) => !item.done)
  const plan = planDrinks(
    stock,
    pending.map(({ drink }) => ({ menu: getMenu(drink.menuId), options: drink })),
  )
  // 얼음이 모자라 막혔지만 HOT은 되는 잔
  const offers = markOfferHot(
    pending.map((item) => item.drink),
    stock,
  )

  return (
    <section aria-labelledby="order-list">
      <h2 className="order__heading" id="order-list">
        {t.listTitle}
      </h2>
      <ul className="order__list">
        {order.items.map((item, index) => {
          const { drink, done } = item
          const lines = done ? [] : plan[pending.indexOf(item)]
          const status = statusOf(lines)
          const offerHot = !done && offers[pending.indexOf(item)].offerHot
          return (
            <li key={index} className={`drink drink--row${done ? ' drink--done' : ''}`}>
              <div className="drink__info">
                <DrinkName drink={drink} takeout={order.takeout} />
                {status === 'substitute' && (
                  <span className="badge badge--sub">{substituteReasons(lines).join(', ')}</span>
                )}
                {status === 'blocked' && offerHot && (
                  <span className="badge badge--sub">
                    {blockedReason(lines) + strings.reason.separator + strings.reason.onlyTemp.hot}
                  </span>
                )}
                {status === 'blocked' && !offerHot && (
                  <span className="badge badge--danger">
                    {strings.menu.blocked} · {blockedReason(lines)}
                  </span>
                )}
              </div>
              {done ? (
                <span className="drink__done">{t.done}</span>
              ) : (
                <button type="button" className="btn btn--primary" disabled={disabled} onClick={() => onMake(index)}>
                  {t.make}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// 디저트: 종류를 말하지 않았으면 버튼으로 묻고, 정해지면 [꺼내기]
function DessertList({ order, loading, onDessert, onTake }: Props) {
  const d = strings.dessert
  return (
    <section aria-labelledby="order-dessert">
      <h2 className="order__heading" id="order-dessert">
        {d.title}
      </h2>
      <ul className="order__list">
        {order.desserts.map((dessert, index) => (
          <li key={index} className={`drink drink--row${dessert.done ? ' drink--done' : ''}`}>
            <div className="drink__info">
              <span className="drink__name">
                {dessert.dessertId ? ingredientNames[dessert.dessertId] : d.cake}
                <span>{d.count(dessert.count)}</span>
                {order.takeout && <span className="memo">{t.place.takeout}</span>}
              </span>
              {!dessert.dessertId && (
                <Question label={d.ask}>
                  {dessertIds.map((id) => (
                    <button key={id} type="button" className="btn" onClick={() => onDessert(index, id)}>
                      {ingredientNames[id]}
                    </button>
                  ))}
                  <button type="button" className="btn" onClick={() => onDessert(index, null)}>
                    {d.remove}
                  </button>
                </Question>
              )}
            </div>
            {dessert.done ? (
              <span className="drink__done">{t.done}</span>
            ) : (
              dessert.dessertId && (
                <button type="button" className="btn btn--primary" disabled={loading} onClick={() => onTake(index)}>
                  {d.take}
                </button>
              )
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function TracePanel({ trace }: { trace: TraceStep[] }) {
  return (
    <aside className="trace" aria-label={strings.trace.title}>
      <h2 className="order__heading">{strings.trace.title}</h2>
      {trace.length === 0 ? (
        <p className="trace__empty">{strings.trace.empty}</p>
      ) : (
        <ol className="trace__list">
          {trace.map((step, i) => {
            const { name, text } = traceText(step)
            return (
              <li key={i}>
                <span className="trace__tool">{name}</span>
                <span>→ {text}</span>
              </li>
            )
          })}
        </ol>
      )}
    </aside>
  )
}
