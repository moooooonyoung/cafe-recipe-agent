import type { MenuText } from '../../types'

export const chamomileTea: MenuText = {
  name: '캐모마일 티',
  steps: {
    hot: [
      '컵에 {chamomile_teabag} 넣기',
      '뜨거운 {water} 붓기',
      '3분 우린 뒤 {chamomile_teabag} 꺼내기',
      '{syrup} 넣고 저어 섞기',
      '뚜껑을 닫아 전달하기',
    ],
    // 1~4번째 순서는 근무 경험 기준. 시럽과 뚜껑은 핫과 같게 맞췄다
    ice: [
      '{hot_water}에 {chamomile_teabag} 넣고 7분 우리기',
      '컵에 {ice} 담기',
      '우린 차를 컵에 붓기',
      '찬 {water} 붓기',
      '{syrup} 넣고 저어 섞기',
      '뚜껑을 닫아 전달하기',
    ],
  },
}
