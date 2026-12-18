// 얼음이 모자라 ICE를 못 만드는 잔을 찾는다. 온도는 바꾸지 않고 "따뜻하게 드릴까요?"를 물을 잔만 표시한다.
import { getMenu } from '../data/menus'
import type { Stock } from '../data/stock'
import { planDrinks } from '../logic/inventory'
import type { DraftDrink } from '../logic/order'
import { statusOf } from '../logic/status'
import { resolveOrder } from '../logic/substitution'

export function markOfferHot(drinks: readonly DraftDrink[], stock: Stock): DraftDrink[] {
  // 사이즈를 아직 모르면 레귤러로 본다(사이즈는 재료 종류에 영향이 없다)
  const orders = drinks.map((d) => ({
    menu: getMenu(d.menuId),
    options: { temp: d.temp ?? 'hot', size: d.size ?? 'regular', extraShots: d.extraShots, sweetness: d.sweetness },
  }))
  // 앞의 잔이 얼음을 쓰는 것까지 계산한다
  const plan = planDrinks(stock, orders)

  return drinks.map((drink, i) => {
    const { menu, options } = orders[i]
    const noIce = drink.temp === 'ice' && plan[i].some((l) => l.id === 'ice' && l.state === 'blocked')
    if (!noIce || !menu.temps.includes('hot')) return drink
    const hot = resolveOrder(menu, { ...options, temp: 'hot' }, stock)
    return statusOf(hot) === 'blocked' ? drink : { ...drink, offerHot: true }
  })
}
