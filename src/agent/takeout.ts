// 포장인지는 모델에게 묻지 않고 문장에서 코드가 알아듣는다. 화면에서 언제든 바꿀 수 있다.
export function saidTakeout(input: string): boolean {
  const text = input.replace(/\s+/g, '')
  return /포장|테이크아웃|가져갈|가지고갈/.test(text) && !/포장(말고|안|은아니)/.test(text)
}
