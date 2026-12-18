import { DEFAULT_DESSERTS, dessertIds } from './desserts'
import { ingredients, type IngredientId } from './ingredients'

// 재료별로 남은 잔 수. 0이면 품절.
export type Stock = Record<IngredientId, number>

// 출처: 샘플 값. 기본 잔 수, 부족 경고 기준(이 잔 수 이하), 화면에서 올릴 수 있는 최대 잔 수
export const DEFAULT_SERVINGS = 20
export const LOW_STOCK_SERVINGS = 5
export const MAX_SERVINGS = 99

// 기본 재고. [초기화] 버튼을 누르면 이 상태로 돌아간다.
export const defaultStock = Object.fromEntries(
  Object.keys(ingredients).map((id) => [
    id,
    (dessertIds as readonly string[]).includes(id) ? DEFAULT_DESSERTS : DEFAULT_SERVINGS,
  ]),
) as Stock
