// 재고를 세는 말: 재료는 '잔', 디저트는 '개'
import { dessertIds } from '../data/desserts'
import type { IngredientId } from '../data/ingredients'
import { strings } from '../i18n'

export const stockUnit = (id: IngredientId) =>
  (dessertIds as readonly string[]).includes(id) ? strings.stock.pieces : strings.stock.cups
