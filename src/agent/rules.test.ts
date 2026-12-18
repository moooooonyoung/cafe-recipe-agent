// 수정 후 채점(12/18)에서 틀린 것의 재현 테스트. 모델 응답은 관찰한 모양이다.
import { describe, expect, it } from 'vitest'
import { defaultStock } from '../data/stock'
import { runAgent } from './loop'

const run = (text: string, args: object) =>
  runAgent({ text, stock: defaultStock, hasOrder: false }, async () => ({
    content: { role: 'model', parts: [] },
    calls: [{ name: 'submit_order', args: args as Record<string, unknown> }],
  }))
const drinksOf = async (text: string, drinks: object[]) => {
  const result = await run(text, { drinks })
  return 'drinks' in result ? result.drinks : []
}

describe('M08: 아아·뜨아·아바라의 온도는 코드가 채운다', () => {
  it('모델이 온도를 빠뜨려도 채운다', async () => {
    const drinks = await drinksOf('아바라 하나랑 뜨아 큰 거 하나', [{ menuId: 'vanilla_latte' }, { menuId: 'americano' }])

    expect(drinks.map((d) => d.temp)).toEqual(['ice', 'hot'])
  })

  it('두 줄임말이 다 있거나 정식 이름도 있으면 어느 잔인지 몰라 채우지 않는다', async () => {
    for (const text of ['아아 하나 뜨아 하나', '아아 하나 아메리카노 하나']) {
      expect((await drinksOf(text, [{ menuId: 'americano' }]))[0].temp).toBeUndefined()
    }
  })
})

describe('N26: 나눠 말한 같은 음료', () => {
  it('빠진 사이즈와 "하나만 연하게"를 채운다', async () => {
    const drink = { menuId: 'vanilla_latte' }
    const drinks = await drinksOf('아바라 라지 두 잔인데 하나만 연하게', [drink, drink])

    expect(drinks).toMatchObject([
      { temp: 'ice', size: 'large', memos: [] },
      { temp: 'ice', size: 'large', memos: ['light'] },
    ])
  })

  it('나눠 말한 것이 아니면 다른 잔의 사이즈를 가져오지 않는다', async () => {
    const drinks = await drinksOf('아아 라지 하나 아아 하나', [
      { menuId: 'americano', size: 'large', sizeEvidence: '라지' },
      { menuId: 'americano' },
    ])

    expect(drinks[1].size).toBeUndefined()
  })
})

describe('H06: 안 파는 음료를 달라고 하면 없는 메뉴다', () => {
  it.each([{ unsupported: ['not_order'], drinks: [] }, { drinks: [] }])('%o', async (args) => {
    expect(await run('아이스티 한잔이요', args)).toMatchObject({ kind: 'reject', reason: 'menu' })
  })

  it('잔 수를 말하지 않은 말은 그대로 주문이 아니다', async () => {
    expect(await run('남은 음료 포장해주실수있나요', { drinks: [] })).toMatchObject({ reason: 'not_order' })
  })
})

describe('N12: 양을 말하지 않은 "시럽 넣어서"는 보통', () => {
  const sweetness = async (text: string, evidence: string) =>
    (await drinksOf(text, [{ menuId: 'americano', sweetness: 'more', sweetnessEvidence: evidence }]))[0].sweetness

  it('모델이 많이로 해도 보통이다', async () => {
    expect(await sweetness('아아 라지 시럽 넣어서요', '시럽 넣어서')).toBe('normal')
  })

  it('양을 말했으면 그대로 둔다', async () => {
    expect(await sweetness('아아 시럽 많이 넣어서', '시럽 많이')).toBe('more')
    expect(await sweetness('아아 시럽 더 넣어주세요', '시럽 더 넣어')).toBe('more')
  })
})
