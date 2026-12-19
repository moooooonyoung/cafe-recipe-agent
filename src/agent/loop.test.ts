import { describe, expect, it } from 'vitest'
import { defaultStock } from '../data/stock'
import { soldOut } from '../logic/testHelpers'
import { runAgent, type Generate, type ModelCall } from './loop'

// 정해 둔 함수 호출을 차례로 내는 가짜 모델
function fakeModel(...turns: ModelCall[][]): Generate {
  let turn = 0
  return async () => ({ content: { role: 'model', parts: [] }, calls: turns[turn++] ?? [] })
}

const call = (name: string, args: Record<string, unknown> = {}): ModelCall => ({ name, args })
const submit = (...drinks: object[]) => call('submit_order', { drinks })

const run = (text: string, turns: ModelCall[][], stock = defaultStock, hasOrder = false) =>
  runAgent({ text, stock, hasOrder }, fakeModel(...turns))

const iceAmericano = {
  menuId: 'americano',
  temp: 'ice',
  tempEvidence: '아아',
  size: 'large',
  sizeEvidence: '큰 거',
}

describe('주문 해석', () => {
  it('말한 옵션은 담고 말하지 않은 샷·당도는 메뉴 기본값으로 채운다', async () => {
    const result = await run('아아 큰 거 하나', [[submit(iceAmericano)]])

    expect(result).toMatchObject({
      kind: 'order',
      drinks: [{ menuId: 'americano', temp: 'ice', size: 'large', extraShots: 0, sweetness: 'none', memos: [] }],
    })
  })

  it('결과에는 g·ml 같은 양이 들어가지 않는다', async () => {
    const result = await run('아아 큰 거 하나', [[submit({ ...iceAmericano, ice: 999, amount: '999g' })]])

    expect(JSON.stringify(result)).not.toContain('999')
  })

  it('조회 도구의 결과를 기록에 순서대로 남긴다', async () => {
    const latte = { ...iceAmericano, menuId: 'oat_latte', tempEvidence: '아이스' }
    const result = await run(
      '아이스 오트 라떼 큰 거',
      [
        [call('search_menu', { query: '오트 라떼' })],
        [call('check_stock', { menuId: 'oat_latte', temp: 'ice', size: 'large' })],
        [call('find_substitute', { menuId: 'oat_latte', ingredientId: 'oat_milk' })],
        [submit(latte)],
      ],
      soldOut('oat_milk'),
    )

    expect(result.kind).toBe('order')
    expect(result.trace).toEqual([
      { tool: 'search_menu', menuIds: ['oat_latte'] },
      { tool: 'check_stock', menuId: 'oat_latte', status: 'substitute', soldOut: ['oat_milk'] },
      { tool: 'find_substitute', ingredient: 'oat_milk', substitute: 'milk' },
    ])
  })

  it('대체 불가 재료에는 대체재를 알려주지 않는다', async () => {
    const result = await run(
      '아아 큰 거',
      [[call('find_substitute', { menuId: 'cappuccino', ingredientId: 'milk' })], [submit(iceAmericano)]],
      soldOut('milk'),
    )

    expect(result.trace).toEqual([{ tool: 'find_substitute', ingredient: 'milk' }])
  })
})

describe('되묻기', () => {
  it('근거 표현이 주문에 없으면 모델이 채운 사이즈를 버리고 되묻는다', async () => {
    const result = await run('아아 한 잔', [[submit({ ...iceAmericano, sizeEvidence: '큰 거' })]])

    expect(result.kind).toBe('ask')
    expect(result).toMatchObject({ drinks: [{ temp: 'ice' }] })
    expect(result).not.toHaveProperty('drinks.0.size')
    expect(result.trace).toEqual([{ tool: 'check', result: 'ask', missing: ['size'] }])
  })

  it('모델이 ask_staff를 부르면 도구 호출로 기록한다', async () => {
    const drinks = [{ menuId: 'oat_latte' }]
    const result = await run('라떼 하나 오트로요', [[call('ask_staff', { drinks })]])

    expect(result.kind).toBe('ask')
    expect(result.trace).toEqual([{ tool: 'ask_staff', missing: ['temp', 'size'] }])
  })

  it('한 가지 온도만 파는 메뉴는 온도를 묻지 않는다', async () => {
    const cappuccino = { menuId: 'cappuccino', size: 'large', sizeEvidence: '큰 거' }
    const result = await run('카푸치노 큰 거', [[submit(cappuccino)]])

    expect(result).toMatchObject({ kind: 'order', drinks: [{ temp: 'hot' }] })
  })
})

describe('얼음 품절', () => {
  it('HOT으로 바꾸지 않고 따뜻하게 드릴지 되묻는다', async () => {
    const result = await run('아아 큰 거', [[submit(iceAmericano)]], soldOut('ice'))

    expect(result).toMatchObject({ kind: 'ask', drinks: [{ temp: 'ice', offerHot: true }] })
    expect(result.trace).toEqual([{ tool: 'check', result: 'offer_hot' }])
  })

  it('앞의 잔이 얼음을 다 쓰면 뒤의 잔만 되묻는다', async () => {
    const stock = { ...defaultStock, ice: 1 }
    const result = await run('아아 큰 거 두 잔', [[submit(iceAmericano, iceAmericano)]], stock)

    expect(result).toHaveProperty('drinks.1.offerHot', true)
    expect(result).not.toHaveProperty('drinks.0.offerHot')
  })

  it('ICE만 파는 메뉴는 HOT을 제안하지 않는다', async () => {
    const ade = { menuId: 'lemon_ade', size: 'large', sizeEvidence: '큰 거' }
    const result = await run('레몬에이드 큰 거', [[submit({ ...ade, temp: 'ice', tempEvidence: '레몬에이드' })]], soldOut('ice'))

    expect(result.kind).toBe('order')
  })

  it('HOT도 못 만들면 제안하지 않는다', async () => {
    const result = await run('아아 큰 거', [[submit(iceAmericano)]], soldOut('ice', 'espresso'))

    expect(result.kind).toBe('order')
  })
})

describe('거부', () => {
  const rejected = async (drink: object, text = '아아 아이스 따뜻한 큰 거 덜 달게') =>
    run(text, [[submit({ ...iceAmericano, ...drink })]])

  it.each([
    ['없는 메뉴', { menuId: 'mocha' }, 'menu'],
    ['팔지 않는 온도', { menuId: 'lemon_ade', temp: 'hot', tempEvidence: '따뜻한' }, 'option'],
    ['논커피 샷 추가', { menuId: 'choco_latte', extraShots: 1 }, 'option'],
    ['당도 옵션이 없는 메뉴의 당도', { menuId: 'lemon_ade', sweetness: 'less', sweetnessEvidence: '덜 달게' }, 'option'],
    ['목록 밖 메모', { memos: ['extra_hot'] }, 'other'],
    ['반대되는 메모', { memos: ['light', 'strong'] }, 'option'],
    ['핫 음료의 얼음 메모', { temp: 'hot', tempEvidence: '따뜻한', memos: ['less_ice'] }, 'option'],
  ])('%s는 거부한다', async (_name, drink, reason) => {
    expect(await rejected(drink)).toMatchObject({ kind: 'reject', reason })
  })

  it('지원하지 않는 요청이라고 하면 주문 전체를 거부한다', async () => {
    const result = await run('디카페인 아아', [
      [call('submit_order', { drinks: [iceAmericano], unsupported: ['whip', 'decaf'] })],
    ])

    expect(result).toMatchObject({ kind: 'reject', reason: 'decaf' })
  })

  it('휘핑은 지원하지 않는다고 알리고 음료는 진행한다', async () => {
    const result = await run('아아 큰 거 휘핑 올려', [
      [call('submit_order', { drinks: [iceAmericano], unsupported: ['whip'] })],
    ])

    expect(result).toMatchObject({ kind: 'order', skipped: ['whip'], drinks: [{ menuId: 'americano' }] })
  })

  it('10잔을 넘으면 거부한다', async () => {
    const result = await run('아아 큰 거', [[submit(...Array(11).fill(iceAmericano))]])

    expect(result).toMatchObject({ kind: 'reject', reason: 'too_many' })
  })
})

describe('완료와 루프 제한', () => {
  it('진행 중인 주문이 있을 때만 완료로 본다', async () => {
    const turns = [[call('complete_order')]]

    expect((await run('나갔어', turns, defaultStock, true)).kind).toBe('complete')
    expect((await run('나갔어', turns, defaultStock, false)).kind).toBe('reject')
  })

  it('끝내는 함수 없이 계속 조회하면 멈춘다', async () => {
    const turns = Array(10).fill([call('search_menu', { query: '라떼' })])

    await expect(run('라떼', turns)).rejects.toThrow('no final function call')
  })
})
