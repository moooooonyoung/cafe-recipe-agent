// 작업 기록 한 줄의 문장. 도구 결과(id, 상태, 잔 수)와 i18n 문구로만 만든다. 모델이 쓴 문장은 없다.
import type { IngredientId } from '../data/ingredients'
import { ingredientNames, menuText, strings } from '../i18n'
import type { MissingItem, TraceStep } from './order'

const t = strings.trace

const names = (ids: readonly IngredientId[]) => ids.map((id) => ingredientNames[id]).join(', ')

const asking = (missing: readonly MissingItem[]) => t.asking(missing.map((item) => t.missing[item]).join('·'))

export function traceText(step: TraceStep): { name: string; text: string } {
  switch (step.tool) {
    case 'search_menu': {
      const found = step.menuIds.map((id) => menuText[id].name).join(', ')
      return { name: step.tool, text: found || t.noMenu }
    }
    case 'check_stock': {
      const parts = [menuText[step.menuId].name]
      if (step.soldOut.length > 0) parts.push(strings.reason.soldOut(names(step.soldOut)))
      parts.push(t.status[step.status])
      if (step.servings !== undefined) parts.push(t.servings(step.servings))
      // 재고가 잔 수라서 여기는 항상 '잔'이다
      return { name: step.tool, text: parts.join(' · ') }
    }
    case 'find_substitute': {
      const to = step.substitute ? ingredientNames[step.substitute] : t.noSubstitute
      return { name: step.tool, text: `${ingredientNames[step.ingredient]} → ${to}` }
    }
    case 'ask_staff':
      return { name: step.tool, text: asking(step.missing) }
    case 'complete_order':
      return { name: step.tool, text: t.completeOrder }
    case 'flag_low_stock':
      return { name: step.tool, text: step.ingredients.length > 0 ? t.low(names(step.ingredients)) : t.noLow }
    case 'check':
      return { name: t.check, text: step.result === 'ask' ? asking(step.missing) : t.checkResult[step.result] }
  }
}
