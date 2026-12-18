import type { MenuId } from '../../../data/menus'

// 손님이 줄여 부르는 말. search_menu가 메뉴 이름과 함께 찾는다. 그냥 "라떼"는 카페라떼다.
export const menuAliases: Partial<Record<MenuId, readonly string[]>> = {
  americano: ['아아', '뜨아'],
  latte: ['라떼'],
  vanilla_latte: ['아바라'],
  oat_latte: ['오트로'],
  choco_latte: ['초코'],
}
