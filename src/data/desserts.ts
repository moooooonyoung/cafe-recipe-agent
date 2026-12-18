// 레시피 없이 진열장에서 꺼내는 메뉴. 남은 개수는 재료처럼 재고(data/ingredients.ts)에 둔다.
// 출처: 샘플 값(종류와 기본 개수)
export const dessertIds = ['cheesecake', 'chocolate_cake'] as const
export type DessertId = (typeof dessertIds)[number]

export const DEFAULT_DESSERTS = 10
