import type { MenuId } from '../../../data/menus'

// 손님이 줄여 부르는 말. search_menu가 메뉴 이름과 함께 찾는다. 그냥 "라떼"는 카페라떼지만,
// 오트 라떼도 후보로 함께 돌려준다(src/agent/tools.ts). 바꾸면 nicknames.test.ts로 확인한다.
export const menuAliases: Partial<Record<MenuId, readonly string[]>> = {
  americano: ['아아', '뜨아'],
  latte: ['라떼'],
  vanilla_latte: ['아바라'],
  oat_latte: ['오트로', '오트밀크', '오트우유'],
  choco_latte: ['초코'],
  chamomile_tea: ['캐모마일'],
}
