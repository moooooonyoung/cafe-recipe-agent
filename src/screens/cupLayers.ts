// 컵 그림에 쌓을 재료의 순서(아래부터). 제조 단계 문장에 재료가 처음 나오는 순서를 따른다.
import type { IngredientId } from '../data/ingredients'
import type { MenuId } from '../data/menus'
import type { Options } from '../data/types'
import { menuText } from '../i18n'
import type { MenuText } from '../i18n/types'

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
