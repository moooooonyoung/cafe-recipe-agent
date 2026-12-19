import type { Unit } from '../../data/ingredients'
import type { Category, ExtraShots, FillLevel, Size, Sweetness, Temperature } from '../../data/types'
import type { Memo, RejectReason, SkippedRequest } from '../../logic/order'
import type { Status } from '../../logic/status'
import { euro } from './josa'

// 화면에 보이는 한국어 문구. 영어를 추가하면 en.ts를 같은 모양으로 만든다.
export const ko = {
  // 이 언어의 정렬 기준(Intl.Collator에 넘긴다). 영어를 추가하면 'en'.
  locale: 'ko',
  appTitle: '카페 레시피 가이드',
  sweetness: {
    none: '없음',
    less: '덜 달게',
    normal: '보통',
    more: '많이',
  } satisfies Record<Sweetness, string>,
  // 숫자 대신 FillLevel로 적은 재료 양(예: 물 '컵 선까지')
  fillLevel: {
    'to-line': '컵 선까지',
    'to-full': '컵 가득',
  } satisfies Record<FillLevel, string>,
  // 숫자 양 뒤에 붙는 단위
  unit: {
    ml: 'ml',
    g: 'g',
    shot: '샷',
    pump: '펌프',
    ea: '개',
  } satisfies Record<Unit, string>,
  // 아이스·핫은 색과 글자를 함께 쓴다(색만으로 구분하지 않는다)
  temp: {
    ice: 'ICE ❄️',
    hot: 'HOT 🔥',
  } satisfies Record<Temperature, string>,
  size: { regular: '레귤러', large: '라지' } satisfies Record<Size, string>,
  shots: { 0: '추가 없음', 1: '+1샷', 2: '+2샷' } satisfies Record<ExtraShots, string>,
  // 옵션 요약(가이드 화면 맨 위)
  summary: {
    shots: (n: number) => `샷 +${n}`,
    sweetness: (label: string) => `당도 ${label}`,
  },
  // 옵션 확인 화면
  options: {
    back: '메뉴로 돌아가기',
    temp: '온도',
    size: '사이즈',
    extraShots: '샷 추가',
    sweetness: '당도',
    start: '레시피 보기',
    // 기본 옵션이 재고 때문에 막혀서 옵션을 자동으로 바꿨을 때의 안내. cause는 '얼음 품절' 같은 이유
    notice: '안내',
    switchedTemp: {
      ice: (cause: string) => `${cause}로 ICE로 바꿨어요`,
      hot: (cause: string) => `${cause}로 HOT으로 바꿨어요`,
    } satisfies Record<Temperature, (cause: string) => string>,
    switchedSweetness: (cause: string, label: string) => `${cause}로 당도를 바꿨어요 (${label})`,
  },
  // 제조 가이드 화면
  guide: {
    editOptions: '옵션 바꾸기', // 옵션 요약을 누르면 옵션 화면으로 돌아간다
    ingredients: '재료',
    stepsLabel: '만드는 순서', // 단계 목록의 이름(화면 낭독기용)
    soldOut: '✕ 품절',
    // 대체한 재료에 붙는 배지. from은 원래 재료 이름
    substituted: (from: string) => `대체 · ${from} 대신`,
    // 대체 제안 배너. from은 품절된 재료, to는 대체 후보
    suggest: (from: string, to: string) => `${from} 품절 → ${euro(to)} 대체할까요?`,
    apply: '대체 적용',
    cancel: '취소',
    blocked: '✕ 제조 불가',
    // 제조 불가 패널의 설명: 후보를 모두 취소했는지, 처음부터 대체할 수 없었는지
    blockedHint: {
      cancelled: '대체 후보를 모두 취소했어요',
      unavailable: '대체할 수 있는 재료가 없어요',
    },
    done: '✓ 완료',
    toMenu: '메뉴로 돌아가기',
    toOrder: '주문으로 돌아가기',
    complete: '음료 완성 · 재고 차감',
  },
  // 메뉴 선택 화면
  menu: {
    openStock: '재고 관리',
    category: {
      coffee: '커피',
      'non-coffee': '논커피',
      'tea-ade': '티·에이드',
    } satisfies Record<Category, string>,
    substitute: '대체 필요',
    blocked: '✕ 제조 불가',
    tempOff: '불가', // 안 되는 온도 칩(취소선)을 화면 낭독기에 알린다
  },
  // 요청 메모
  memo: {
    less_ice: '얼음 적게',
    more_ice: '얼음 많이',
    light: '연하게',
    strong: '진하게',
  } satisfies Record<Memo, string>,
  // 주문 입력 화면
  order: {
    open: '주문 입력',
    openPending: (n: number) => `주문 ${n}개 남음`,
    title: '주문 입력',
    back: '메뉴로 돌아가기',
    label: '손님 주문',
    placeholder: '예: 아아 큰 거 두 잔, 하나는 샷 추가',
    submit: '주문 해석',
    loading: '해석하는 중…',
    error: '주문을 해석하지 못했어요. 다시 시도하거나, 메뉴 버튼으로도 만들 수 있어요.',
    useMenu: '메뉴 버튼으로 만들기',
    input: (text: string) => `입력: ${text}`,
    askTitle: '손님께 확인해 주세요',
    askTemp: '온도는요?',
    askSize: '사이즈는요?',
    confirmTemp: { hot: '따뜻하게 드릴까요?', ice: '차갑게 드릴까요?' } satisfies Record<Temperature, string>,
    yesTemp: { hot: '네, 따뜻하게', ice: '네, 차갑게' } satisfies Record<Temperature, string>,
    noTemp: { hot: '아니요, 따뜻하게', ice: '아니요, 차갑게' } satisfies Record<Temperature, string>,
    offerHot: '얼음이 없어 따뜻하게 드릴까요?',
    acceptHot: '네, 따뜻하게',
    removeDrink: '이 잔 빼기',
    listTitle: '주문한 음료',
    number: (no: number) => `주문번호 ${no}번`,
    callDrink: (no: string) => `${no}번 손님 음료 나왔습니다~`,
    callOther: (no: string) => `${no}번 손님 주문 나왔습니다~`,
    place: { dineIn: '매장', takeout: '포장' },
    placeLabel: '매장 또는 포장',
    make: '만들기',
    done: '✓ 완성',
    completed: '주문을 완료하고 재고를 차감했어요',
    cannotComplete:
      '확인할 질문이 남았거나, 대체를 정하지 않았거나 만들 수 없는 음료가 있어 차감하지 않았어요',
    rejectedDrink: (name: string, reason: string) => `✕ ${name} 1잔은 빼요 · ${reason}`,
    unknownDrink: '음료',
    skipped: { whip: '휘핑은 지원하지 않는 요청이에요. 음료만 진행해요' } satisfies Record<SkippedRequest, string>,
    reject: {
      decaf: '디카페인은 지원하지 않아요',
      milk_change: '이 메뉴는 우유를 바꿀 수 없어요',
      menu: '없는 메뉴예요',
      option: '이 메뉴에 없는 옵션이에요',
      too_many: '한 번에 10잔까지 입력할 수 있어요',
      not_order: '주문으로 알아듣지 못했어요',
      no_order: '완료할 주문이 없어요',
      other: '지원하지 않는 요청이에요',
    } satisfies Record<RejectReason, string>,
  },
  // 에이전트 작업 기록 패널
  trace: {
    title: '에이전트 작업 기록',
    empty: '주문을 입력하면 사용한 도구가 순서대로 보여요',
    noMenu: '일치하는 이름 없음 · 전체 메뉴에서 고름',
    status: { ok: '가능', substitute: '대체 필요', blocked: '제조 불가' } satisfies Record<Status, string>,
    servings: (n: number) => `${n}잔분`,
    noSubstitute: '대체 재료 없음',
    asking: (items: string) => `${items} 되묻기`,
    missing: { temp: '온도', size: '사이즈', dessert: '케이크 종류' },
    completeOrder: '주문 완료 요청',
    low: (names: string) => `${names} 부족`,
    noLow: '부족한 재료 없음',
    check: '확인',
    checkResult: {
      offer_hot: '얼음 부족 → HOT 제안',
      reject: '지원하지 않는 요청 거부',
    },
  },
  // 디저트(레시피 없이 진열장에서 꺼낸다)
  dessert: {
    title: '디저트',
    guide: '진열장에서 꺼내기',
    left: (n: number) => `남은 개수 ${n}개`,
    complete: '꺼냈어요 · 재고 차감',
    short: '품절 · 남은 개수가 모자라요',
    count: (n: number) => `${n}개`,
    ask: '어떤 케이크로 드릴까요?',
    cake: '케이크',
    remove: '빼기',
    take: '꺼내기',
  },
  // 부족 경고 한 줄
  lowStock: (list: string) => `⚠ 부족: ${list}`,
  // 재고 관리 화면
  stock: {
    title: '재고 관리',
    back: '메뉴로 돌아가기',
    hint: '숫자는 앞으로 만들 수 있는 잔 수입니다',
    soldOut: '품절',
    refill: '채우기',
    cups: '잔',
    pieces: '개',
    low: (amount: string) => `부족 · ${amount}`,
    summary: (soldOut: number, low: number) =>
      soldOut === 0 && low === 0 ? '모두 충분' : `품절 ${soldOut}개 · 부족 ${low}개`,
    decrease: (name: string, unit: string) => `${name} 1${unit} 줄이기`,
    increase: (name: string, unit: string) => `${name} 1${unit} 늘리기`,
    reset: '초기화',
    resetAsk: '기본 재고로 되돌릴까요?',
    resetCancel: '취소',
  },
  // 메뉴 카드 배지와 옵션 선택지에 붙는 짧은 사유
  reason: {
    soldOut: (name: string) => `${name} 품절`,
    substitute: (from: string, to: string) => `${from} → ${to} 대체`,
    onlyTemp: { hot: 'HOT만 가능', ice: 'ICE만 가능' } satisfies Record<Temperature, string>,
    onlySweetness: (label: string) => `당도 ${label}만 가능`,
    separator: ' · ',
  },
}
