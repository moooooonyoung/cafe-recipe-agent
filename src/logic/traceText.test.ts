import { describe, expect, it } from 'vitest'
import { traceText } from './traceText'

describe('작업 기록 문장', () => {
  it('도구 결과의 id를 데이터 이름으로 바꿔 보여준다', () => {
    expect(traceText({ tool: 'search_menu', menuIds: ['americano'] })).toEqual({
      name: 'search_menu',
      text: '아메리카노',
    })
    expect(
      traceText({ tool: 'check_stock', menuId: 'oat_latte', status: 'substitute', soldOut: ['oat_milk'] }).text,
    ).toBe('오트 라떼 · 오트밀크 품절 · 대체 필요')
    expect(traceText({ tool: 'find_substitute', ingredient: 'oat_milk', substitute: 'milk' }).text).toBe(
      '오트밀크 → 우유',
    )
  })

  it('코드의 판단은 도구 이름이 아니라 확인으로 표시한다', () => {
    expect(traceText({ tool: 'check', result: 'offer_hot' })).toEqual({
      name: '확인',
      text: '얼음 부족 → HOT 제안',
    })
  })
})
