import type { MenuText } from '../../types'

export const chamomileTea: MenuText = {
  name: '캐모마일 티',
  steps: {
    hot: [
      '컵에 {chamomile_teabag} 넣기',
      '뜨거운 {water} 붓기',
      '3분 우린 뒤 {chamomile_teabag} 꺼내기',
      '뚜껑을 닫아 전달하기',
    ],
    // 뚜껑 전까지의 순서는 근무 경험 기준
    ice: [
      '{hot_water}에 {chamomile_teabag} 넣고 7분 우리기',
      '컵에 {ice} 담기',
      '우린 차를 컵에 붓기',
      '찬 {water} 붓기',
      '뚜껑을 닫아 전달하기',
    ],
  },
}
