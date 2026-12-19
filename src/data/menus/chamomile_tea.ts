import type { Menu } from '../types'

// 캐모마일에는 시럽을 넣지 않는다(근무 경험 기준). 그래서 당도 옵션이 없다.
// 출처: 핫은 샘플 값(3분 우리는 단계는 검토에서 정함).
// 아이스의 순서(뜨거운 물에 7분 우리기 → 얼음 → 우린 차 붓기 → 컵 선까지 찬물)는 근무 경험 기준이고,
// 우리는 물 양과 얼음 양은 샘플 값이다.
export const chamomileTea = {
  id: 'chamomile_tea',
  category: 'tea-ade',
  temps: ['hot', 'ice'],
  defaults: { temp: 'hot', sweetness: 'none' },
  recipes: {
    hot: {
      chamomile_teabag: { regular: 1, large: 1 },
      water: { regular: 300, large: 400 },
    },
    ice: {
      chamomile_teabag: { regular: 1, large: 1 },
      hot_water: { regular: 150, large: 200 }, // 샘플 값
      ice: { regular: 150, large: 200 }, // 샘플 값
      water: { regular: 'to-line', large: 'to-line' }, // 근무 경험 기준
    },
  },
  nonSubstitutable: ['chamomile_teabag'],
} as const satisfies Menu
