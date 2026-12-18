// 얼음이 모자라 ICE를 못 만드는 잔을 찾는다. 온도는 바꾸지 않고 "따뜻하게 드릴까요?"를 물을 잔만 표시한다.
import { getMenu } from '../data/menus'
import type { Stock } from '../data/stock'
import { planDrinks } from './inventory'
import type { DraftDrink } from './order'
import { statusOf } from './status'
import { resolveOrder } from './substitution'

export function markOfferHot(input: readonly DraftDrink[], stock: Stock): DraftDrink[] {
  // 전에 붙인 표시는 지우고 지금의 온도와 재고로 다시 판단한다(HOT으로 바꾼 잔에 질문이 남지 않게)
  const drinks = input.map(({ offerHot: _, ...drink }) => drink as DraftDrink)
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
