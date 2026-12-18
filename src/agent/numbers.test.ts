// 수용 기준 4: 화면의 수치는 모두 데이터에서 온다. 모델은 g·ml를 보낼 곳이 없고, 보내도 버려진다.
import { describe, expect, it } from 'vitest'
import { getMenu } from '../data/menus'
import { orderLines } from '../logic/recipe'
import { declarations } from './tools'
import { validateDrinks } from './validate'

const drinkKeys = ['menuId', 'temp', 'size', 'extraShots', 'sweetness', 'memos']

describe('수치는 데이터에서만 온다', () => {
  it('모델에게 알려주는 함수에는 재료 양을 적는 항목이 없다', () => {
    const schemas = JSON.stringify(declarations.map((d) => d.parametersJsonSchema))

    expect(schemas).not.toMatch(/"(amount|qty|quantity|grams?|ml|unit|steps?)"/i)
  })

  it('모델이 양을 끼워 보내도 버리고, 가이드 양은 레시피 데이터의 값이다', () => {
    const raw = {
      menuId: 'latte',
      temp: 'ice',
      tempEvidence: '아이스',
      size: 'large',
      sizeEvidence: '라지',
      amount: 999,
      milk: 999,
    }
    const result = validateDrinks([raw], '아이스 라떼 라지')
    if ('reject' in result) throw new Error(result.reject)
    const drink = result.drinks[0]

    expect(Object.keys(drink).sort()).toEqual([...drinkKeys].sort())
    const menu = getMenu(drink.menuId)
    const lines = orderLines(menu, { temp: 'ice', size: 'large', extraShots: 0, sweetness: drink.sweetness })
    expect(lines.find((l) => l.id === 'milk')!.amount).toEqual(menu.recipes.ice!.milk!.large)
  })
})
