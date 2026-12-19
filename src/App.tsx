import { useState } from 'react'
import type { DessertId } from './data/desserts'
import type { MenuId } from './data/menus'
import type { Options } from './data/types'
import { completeDrink } from './logic/inventory'
import { markOfferHot } from './logic/offerHot'
import { strings } from './i18n'
import { answer, answerDessert, switchToHot, takeDessert, type OrderItem } from './logic/orderFlow'
import './App.css'
import { noDecisions, type Decisions, type ResolvedLine } from './logic/substitution'
import DessertScreen from './screens/DessertScreen'
import GuideScreen from './screens/GuideScreen'
import MenuScreen from './screens/MenuScreen'
import OptionsScreen from './screens/OptionsScreen'
import OrderScreen from './screens/OrderScreen'
import StockScreen from './screens/StockScreen'
import { useOrder } from './useOrder'
import { useStock } from './useStock'

// 라우팅 라이브러리 없이 화면 상태로 전환한다.
type Screen =
  | { name: 'menu' }
  | { name: 'stock' }
  | { name: 'options'; menuId: MenuId; options?: Options } // options: 가이드에서 돌아올 때
  | { name: 'guide'; menuId: MenuId; options: Options; decisions: Decisions }
  | { name: 'orderGuide'; index: number }
  | { name: 'dessert'; dessertId: DessertId }
  | { name: 'orderDessert'; index: number }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'menu' })
  const { stock, set, reset, replace } = useStock()
  const { order, setOrder, submit, loading, failed, resetNumber, numberUsed } = useOrder(stock, replace)
  // 메뉴 버튼으로 만드는 음료의 매장/포장. 메뉴로 돌아가면 매장으로 되돌린다.
  const [menuTakeout, setMenuTakeout] = useState(false)
  const toMenu = () => {
    setMenuTakeout(false)
    setScreen({ name: 'menu' })
  }
  // 주문 입력·주문표와 메뉴판은 처음 화면 하나에 함께 있다
  const toOrder = toMenu

  // 음료 1잔 완성: 실제로 쓴 재료를 1잔분씩 차감한다
  function deduct(lines: ResolvedLine[]) {
    const next = completeDrink(stock, lines)
    if (next) replace(next)
  }

  function take(id: DessertId, count: number) {
    const next = takeDessert(stock, id, count)
    if (next) replace(next)
  }

  function updateItem(index: number, patch: Partial<OrderItem>) {
    setOrder({ ...order, items: order.items.map((item, i) => (i === index ? { ...item, ...patch } : item)) })
  }

  switch (screen.name) {
    case 'stock':
      return (
        <StockScreen
          stock={stock}
          onChange={set}
          onReset={reset}
          numberUsed={numberUsed}
          onResetNumber={resetNumber}
          onBack={toMenu}
        />
      )
    case 'orderGuide': {
      const { drink, decisions } = order.items[screen.index]
      const offerHot = markOfferHot([drink], stock)[0].offerHot
      return (
        <GuideScreen
          // 온도를 바꾸면 단계가 달라지므로 체크 표시를 새로 시작한다
          key={`${screen.index}-${drink.temp}`}
          onOfferHot={offerHot ? () => setOrder(switchToHot(order, screen.index)) : undefined}
          menuId={drink.menuId}
          options={drink}
          memos={drink.memos}
          takeout={order.takeout}
          stock={stock}
          decisions={decisions}
          onDecisions={(next) => updateItem(screen.index, { decisions: next })}
          fromOrder
          onBack={toOrder}
          onComplete={(lines) => {
            deduct(lines)
            updateItem(screen.index, { done: true })
            toOrder()
          }}
        />
      )
    }
    case 'dessert':
      return (
        <DessertScreen
          dessertId={screen.dessertId}
          count={1}
          stock={stock}
          takeout={menuTakeout}
          onTakeout={setMenuTakeout}
          backLabel={strings.guide.toMenu}
          onBack={toMenu}
          onComplete={() => {
            take(screen.dessertId, 1)
            toMenu()
          }}
        />
      )
    case 'orderDessert': {
      const { dessertId, count } = order.desserts[screen.index]
      return (
        <DessertScreen
          dessertId={dessertId!}
          count={count}
          stock={stock}
          takeout={order.takeout}
          backLabel={strings.guide.toOrder}
          onBack={toOrder}
          onComplete={() => {
            take(dessertId!, count)
            setOrder({
              ...order,
              desserts: order.desserts.map((d, i) => (i === screen.index ? { ...d, done: true } : d)),
            })
            toOrder()
          }}
        />
      )
    }
    case 'options':
      return (
        <OptionsScreen
          menuId={screen.menuId}
          initial={screen.options}
          stock={stock}
          takeout={menuTakeout}
          onTakeout={setMenuTakeout}
          onBack={toMenu}
          onStart={(options) => setScreen({ name: 'guide', menuId: screen.menuId, options, decisions: noDecisions })}
        />
      )
    case 'guide':
      return (
        <GuideScreen
          menuId={screen.menuId}
          options={screen.options}
          takeout={menuTakeout}
          stock={stock}
          decisions={screen.decisions}
          onDecisions={(decisions) => setScreen({ ...screen, decisions })}
          // 옵션 화면으로 돌아갈 때는 고른 옵션을 그대로 둔다
          onBack={() => setScreen({ name: 'options', menuId: screen.menuId, options: screen.options })}
          onExit={toMenu}
          onComplete={(lines) => {
            deduct(lines)
            toMenu()
          }}
        />
      )
    default:
      // POS처럼 왼쪽은 메뉴판, 오른쪽은 주문
      return (
        <div className="home">
          <MenuScreen
            stock={stock}
            disabled={loading}
            onOpenStock={() => setScreen({ name: 'stock' })}
            onDessert={(dessertId) => setScreen({ name: 'dessert', dessertId })}
            onSelect={(menuId) => setScreen({ name: 'options', menuId })}
          />
          <OrderScreen
            order={order}
            stock={stock}
            loading={loading}
            failed={failed}
            onSubmit={submit}
            onAnswer={(index, reply) => setOrder(answer(order, index, reply, stock))}
            onMake={(index) => setScreen({ name: 'orderGuide', index })}
            onTakeout={(takeout) => setOrder({ ...order, takeout })}
            onDessert={(index, id) => setOrder(answerDessert(order, index, id))}
            onTake={(index) => setScreen({ name: 'orderDessert', index })}
          />
        </div>
      )
  }
}
