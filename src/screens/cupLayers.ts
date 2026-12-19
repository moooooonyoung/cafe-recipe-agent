// 컵 그림에 쌓을 재료의 순서(아래부터). 제조 단계 문장에 재료가 처음 나오는 순서를 따른다.
import type { IngredientId } from '../data/ingredients'
import type { MenuId } from '../data/menus'
import type { Options } from '../data/types'
import { menuText } from '../i18n'
import type { MenuText } from '../i18n/types'

// 컵에 실제로 담기는 것만. 아이스 티는 티백을 따로 우리므로 빼고, 우린 차는 얼음 위에 붓는다.
export function cupContents<T extends { id: IngredientId }>(layers: readonly T[]): T[] {
  const tea = layers.find((l) => l.id === 'hot_water')
  if (!tea) return [...layers]
  const rest = layers.filter((l) => l !== tea && l.id !== 'chamomile_teabag')
  const afterIce = rest.findIndex((l) => l.id === 'ice') + 1
  return [...rest.slice(0, afterIce), tea, ...rest.slice(afterIce)]
}

export function cupLayers<T extends { id: IngredientId }>(menuId: MenuId, options: Options, lines: readonly T[]): T[] {
  const text: MenuText = menuText[menuId]
  const steps = (options.size === 'large' && text.largeSteps?.[options.temp]) || text.steps[options.temp] || []
  const all = steps.join(' ')
  const at = (id: IngredientId) => {
    const index = all.indexOf(`{${id}}`)
    return index < 0 ? all.length : index
  }
  return [...lines].sort((a, b) => at(a.id) - at(b.id))
}
