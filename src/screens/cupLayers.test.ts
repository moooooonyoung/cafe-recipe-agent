import { describe, expect, it } from 'vitest'
import { getMenu, menus, type MenuId } from '../data/menus'
import type { Temperature } from '../data/types'
import { defaultOptions, orderLines } from '../logic/recipe'
import { cupContents, cupLayers } from './cupLayers'

const layers = (id: MenuId, temp: Temperature) => {
  const options = { ...defaultOptions(getMenu(id)), temp, sweetness: 'normal' as const }
  return cupLayers(id, options, orderLines(getMenu(id), options))
}

describe('컵 그림의 층 순서', () => {
  it('아래부터 제조 단계에서 넣는 순서대로 쌓는다', () => {
    expect(layers('americano', 'ice').map((l) => l.id)).toEqual(['ice', 'water', 'espresso', 'syrup'])
    expect(layers('strawberry_latte', 'ice').map((l) => l.id)).toEqual(['strawberry_puree', 'syrup', 'ice', 'milk'])
  })

  it('아이스 티는 티백 없이, 얼음 위에 우린 차를 붓고 찬물을 채운다', () => {
    expect(cupContents(layers('chamomile_tea', 'ice')).map((l) => l.id)).toEqual(['ice', 'hot_water', 'water', 'syrup'])
  })

  it('모든 메뉴와 온도에서 재료가 빠지거나 겹치지 않는다', () => {
    for (const menu of menus) {
      for (const temp of menu.temps) {
        const options = { ...defaultOptions(menu), temp, sweetness: 'normal' as const }
        const lines = orderLines(menu, options)

        expect(cupLayers(menu.id, options, lines).map((l) => l.id).sort()).toEqual(lines.map((l) => l.id).sort())
      }
    }
  })
})
