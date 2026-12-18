// 모델이 보낸 디저트를 검사한다. 케이크를 말했는지, 어떤 케이크인지는 주문 문장에서 확인한다.
import type { DessertId } from '../data/desserts'
import type { DraftDessert } from '../logic/order'

const kinds: Record<DessertId, RegExp> = {
  cheesecake: /치즈(케이크|케익)|치케/,
  chocolate_cake: /(초코|초콜릿|초콜렛)(케이크|케익)/,
}
const anyCake = /케이크|케익|치케/
const MAX_COUNT = 10

const count = (value: unknown) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_COUNT ? value : 1

export function validateDesserts(raw: unknown, input: string): DraftDessert[] {
  const text = input.replace(/\s+/g, '')
  if (!anyCake.test(text)) return []
  const said = (Object.keys(kinds) as DessertId[]).filter((id) => kinds[id].test(text))

  const items = (Array.isArray(raw) ? raw : []) as { dessertId?: unknown; count?: unknown }[]
  // 모델이 디저트를 빠뜨렸으면 말한 종류대로(없으면 종류 미정) 1개씩 받는다
  if (items.length === 0) {
    return said.length > 0 ? said.map((dessertId) => ({ dessertId, count: 1 })) : [{ count: 1 }]
  }
  // 말하지 않은 종류를 모델이 골랐으면 비워서 되묻는다
  return items.map((item) => {
    const dessertId = said.find((id) => id === item?.dessertId)
    return { ...(dessertId && { dessertId }), count: count(item?.count) }
  })
}
