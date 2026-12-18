// Vercel 화면 확인(12/18, 두 번째)에서 나온 문제의 재현 테스트
import { describe, expect, it } from 'vitest'
import type { DraftDrink } from '../logic/order'
import { drinkDetails } from '../logic/summary'
import { declarations } from './tools'
import { validateDrinks } from './validate'

describe('한 잔만 안 되는 주문', () => {
  const text = '바닐라 라떼 오트로 하나, 아아 큰 거 하나'
  const americano = { menuId: 'americano', temp: 'ice', tempEvidence: '아아', size: 'large', sizeEvidence: '큰 거' }

  // 실제 모델이 두 번째 잔의 menuId를 빠뜨려 두 잔이 모두 거부됐다
  it('모델이 menuId를 빠뜨리지 못하게 필수로 받고, 없는 메뉴는 unknown으로 받는다', () => {
    const submit = declarations.find((d) => d.name === 'submit_order')!
    const drink = (submit.parametersJsonSchema as { properties: { drinks: { items: unknown } } }).properties.drinks
      .items as { required: string[]; properties: { menuId: { enum: string[] } } }

    expect(drink.required).toContain('menuId')
    expect(drink.properties.menuId.enum).toContain('unknown')
  })

  it('unknown은 없는 메뉴로 빼고 나머지는 남긴다', () => {
    const result = validateDrinks([{ menuId: 'unknown' }, americano], text)

    expect(result).toMatchObject({ drinks: [{ menuId: 'americano' }], rejected: [{ reason: 'menu' }] })
  })

  it('있는 메뉴를 없는 메뉴라고 하면, 오트를 찾은 경우 우유 변경 불가로 알린다', () => {
    const result = validateDrinks([{ menuId: 'vanilla_latte', unsupported: ['menu'] }, americano], text)

    expect(result).toMatchObject({
      drinks: [{ menuId: 'americano', size: 'large' }],
      rejected: [{ menuId: 'vanilla_latte', reason: 'milk_change' }],
    })
  })
})

describe('우유를 바꿀 수 없는 라떼에 "오트로"', () => {
  // 실제 모델이 "바닐라 라떼 오트로"를 오트 라떼로 바꿔 바닐라가 빠졌다
  it.each([
    ['바닐라 라떼 오트로 하나, 아아 큰 거 하나', 'oat_latte'],
    ['바닐라 라떼 아이스 라지 오트로요', 'oat_latte'],
    ['아바라 큰 거 오트밀크로', 'vanilla_latte'],
    ['초코 라떼 하나 오트로', 'oat_latte'],
  ])('%s: 모델이 %s로 보내도 만들지 않고 우유 변경 불가로 알린다', (text, menuId) => {
    expect(validateDrinks([{ menuId }], text)).toEqual({ reject: 'milk_change' })
  })

  it.each(['바닐라 라떼 하나, 라떼 하나 오트로', '초코라떼 하나 라떼 오트로 하나', '오트 라떼 하나랑 바닐라 라떼 하나'])(
    '%s: 다른 잔의 오트 라떼는 그대로 둔다',
    (text) => {
      const result = validateDrinks([{ menuId: 'vanilla_latte' }, { menuId: 'oat_latte' }], text)

      expect(result).toMatchObject({ drinks: [{ menuId: 'vanilla_latte' }, { menuId: 'oat_latte' }], rejected: [] })
    },
  )
})

describe('주문 카드의 옵션은 기본값과 다른 것만', () => {
  const drink: DraftDrink = { menuId: 'latte', temp: 'ice', size: 'regular', extraShots: 0, sweetness: 'none', memos: [] }

  it('기본 당도는 적지 않고 사이즈는 항상 적는다', () => {
    expect(drinkDetails(drink)).toEqual(['레귤러'])
    expect(drinkDetails({ ...drink, menuId: 'vanilla_latte', sweetness: 'normal' })).toEqual(['레귤러'])
  })

  it('기본값과 다른 샷·당도·메모는 적는다', () => {
    expect(drinkDetails({ ...drink, menuId: 'vanilla_latte', extraShots: 1, sweetness: 'none' })).toEqual([
      '레귤러',
      '샷 +1',
      '당도 없음',
    ])
  })
})
