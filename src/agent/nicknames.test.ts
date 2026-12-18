// 줄임말(i18n/ko/menus/aliases.ts)을 바꿀 때 평가셋 문장이 깨지지 않는지 검사한다. API는 부르지 않는다.
import { describe, expect, it } from 'vitest'
import cases from '../../eval/orders.json'
import { defaultStock } from '../data/stock'
import { runAgent, type ModelCall } from './loop'
import { runTool } from './tools'

const search = (query: string): string[] => {
  const run = runTool('search_menu', { query }, defaultStock)
  return 'step' in run && run.step.tool === 'search_menu' ? run.step.menuIds : []
}

// 음료가 나뉘는 곳(쉼표, 마침표, "랑")에서 문장을 자른다
const clauses = (text: string) => text.split(/[,.]|랑요?/).filter((c) => c.trim())

describe('평가셋 문장의 메뉴 검색', () => {
  const withDrinks = cases.flatMap((c) => ('drinks' in c.expect ? [{ ...c, drinks: c.expect.drinks! }] : []))

  it.each(withDrinks.map((c) => [c.id, c.text, c.drinks.map((d) => d.menuId)] as const))(
    '%s "%s"의 정답 메뉴가 검색 결과에 있다',
    (_id, text, expected) => {
      const found = clauses(text).flatMap(search)

      for (const menuId of expected) expect(found).toContain(menuId)
    },
  )
})

describe('라떼를 오트로', () => {
  const sentence = '아아 큰 거 두 잔, 하나는 샷 추가. 라떼 하나 오트로요'
  const americano = { menuId: 'americano', temp: 'ice', tempEvidence: '아아', size: 'large', sizeEvidence: '큰 거' }

  const run = (text: string, drinks: object[]) => {
    const calls: ModelCall[] = [{ name: 'submit_order', args: { drinks } }]
    return runAgent({ text, stock: defaultStock, hasOrder: false }, async () => ({
      content: { role: 'model', parts: [] },
      calls,
    }))
  }

  it('"라떼"를 검색하면 카페라떼와 오트 라떼가 함께 나온다', () => {
    expect(search('라떼')).toEqual(['latte', 'oat_latte'])
  })

  it.each(['라떼 오트로', '라떼 오트밀크로', '오트 라떼'])('"%s"를 검색하면 오트 라떼가 나온다', (query) => {
    expect(search(query)).toEqual(['oat_latte'])
  })

  it('모델이 카페라떼의 우유 변경으로 봐도 오트 라떼로 만들고 세 잔 모두 살린다', async () => {
    const result = await run(sentence, [
      americano,
      { ...americano, extraShots: 1 },
      { menuId: 'latte', unsupported: ['milk_change'] },
    ])

    expect(result).toMatchObject({
      kind: 'ask',
      drinks: [{ menuId: 'americano' }, { menuId: 'americano', extraShots: 1 }, { menuId: 'oat_latte' }],
    })
    expect(result).not.toHaveProperty('rejected')
  })

  it('안 되는 잔만 거부하고 나머지는 진행한다', async () => {
    const result = await run('아아 큰 거 하나, 바닐라 라떼 오트로 하나', [
      americano,
      { menuId: 'vanilla_latte', unsupported: ['milk_change'] },
    ])

    expect(result).toMatchObject({
      kind: 'order',
      drinks: [{ menuId: 'americano' }],
      rejected: [{ menuId: 'vanilla_latte', reason: 'milk_change' }],
    })
  })

  it('모든 잔이 안 되면 주문을 거부한다', async () => {
    const result = await run('디카페인 아아 큰 거', [{ ...americano, unsupported: ['decaf'] }])

    expect(result).toMatchObject({ kind: 'reject', reason: 'decaf' })
  })
})
