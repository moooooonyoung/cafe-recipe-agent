// 모델에게 알려주는 도구(함수) 선언과, 결과를 만드는 실행 코드. 판단은 모두 src/logic과 데이터에서 나온다.
import type { FunctionDeclaration } from '@google/genai'
import { dessertIds } from '../data/desserts'
import { ingredients, type IngredientId } from '../data/ingredients'
import { menus, type MenuId } from '../data/menus'
import type { Stock } from '../data/stock'
import { substitutions } from '../data/substitutions'
import type { Menu } from '../data/types'
import { menuAliases, menuText } from '../i18n'
import { lowStock } from '../logic/inventory'
import { memos, rejectReasons, skippableRequests, type TraceStep } from '../logic/order'
import { defaultOptions, sweetnessLevels } from '../logic/recipe'
import { isAvailable } from '../logic/stock'
import { statusOf } from '../logic/status'
import { resolveOrder } from '../logic/substitution'
import { MAX_DRINKS } from './validate'

const menuIds = menus.map((m) => m.id)
const object = (properties: object, required: string[] = []) => ({ type: 'object', properties, required })
const oneOf = (values: readonly string[]) => ({ type: 'string', enum: values })

const drinkSchema = object(
  {
    menuId: oneOf([...menuIds, 'unknown']),
    temp: oneOf(['hot', 'ice']),
    tempEvidence: { type: 'string', description: '온도를 알 수 있는, 주문 문장에 있는 그대로의 표현' },
    size: oneOf(['regular', 'large']),
    sizeEvidence: { type: 'string', description: '사이즈를 말한, 주문 문장에 있는 그대로의 표현' },
    extraShots: { type: 'integer', minimum: 0, maximum: 2 },
    sweetness: oneOf(sweetnessLevels),
    sweetnessEvidence: { type: 'string', description: '당도를 말한, 주문 문장에 있는 그대로의 표현' },
    memos: { type: 'array', items: oneOf(memos) },
    unsupported: {
      type: 'array',
      items: oneOf([...rejectReasons, ...skippableRequests]),
      description: '이 잔에 지원하지 않는 요청이 있으면 적는다',
    },
  },
  // menuId를 선택으로 두면 모델이 멀쩡한 잔에서도 빠뜨린다. 없는 메뉴는 unknown으로 받는다.
  ['menuId'],
)
const drinksSchema = { type: 'array', items: drinkSchema, maxItems: MAX_DRINKS, description: '음료 1잔마다 항목 1개' }

const dessertsSchema = {
  type: 'array',
  items: object({ dessertId: oneOf([...dessertIds, 'cake']), count: { type: 'integer', minimum: 1, maximum: 10 } }, [
    'dessertId',
    'count',
  ]),
  description: '케이크. 종류를 말하지 않았으면 dessertId는 cake',
}

// 음료에 붙지 않는 것만. 음료에 대한 요청은 그 잔의 unsupported에 적게 해야 다른 잔이 살아남는다.
const unsupportedSchema = { type: 'array', items: oneOf(['not_order']) }

export const declarations: FunctionDeclaration[] = [
  {
    name: 'search_menu',
    description: '손님이 말한 음료 이름으로 메뉴를 찾는다. 음료 종류마다 한 번, 한꺼번에 부른다.',
    parametersJsonSchema: object({ query: { type: 'string' } }, ['query']),
  },
  {
    name: 'check_stock',
    description: '현재 재고로 그 메뉴를 만들 수 있는지 확인한다.',
    parametersJsonSchema: object(
      {
        menuId: oneOf(menuIds),
        temp: oneOf(['hot', 'ice']),
        size: oneOf(['regular', 'large']),
        sweetness: oneOf(sweetnessLevels),
      },
      ['menuId'],
    ),
  },
  {
    name: 'find_substitute',
    description: '품절된 재료를 대신할 수 있는 재료를 규칙에서 찾는다.',
    parametersJsonSchema: object(
      { menuId: oneOf(menuIds), ingredientId: oneOf(Object.keys(ingredients)) },
      ['menuId', 'ingredientId'],
    ),
  },
  {
    name: 'ask_staff',
    description: '온도나 사이즈를 말하지 않은 음료가 있으면 직원에게 되묻는다. 주문의 모든 잔을 넘긴다.',
    parametersJsonSchema: object(
      { drinks: drinksSchema, desserts: dessertsSchema, unsupported: unsupportedSchema },
      ['drinks'],
    ),
  },
  {
    name: 'submit_order',
    description: '해석을 마친 주문을 낸다. 지원하지 않는 요청이 있으면 unsupported에 적는다.',
    parametersJsonSchema: object(
      { drinks: drinksSchema, desserts: dessertsSchema, unsupported: unsupportedSchema },
      ['drinks'],
    ),
  },
  {
    name: 'complete_order',
    description: '직원이 방금 주문의 음료가 나갔다고 하면 부른다.',
    parametersJsonSchema: object({}),
  },
  {
    name: 'flag_low_stock',
    description: '직원이 부족한 재료를 물으면 부른다.',
    parametersJsonSchema: object({}),
  },
]

const squash = (text: string) => text.replace(/\s+/g, '').toLowerCase()

// 말한 것 안에 메뉴 이름이나 줄임말이 있으면 가장 길게 맞은 것을 고른다("바닐라 라떼"는 "라떼"보다 길게 맞는다).
// 없으면 말한 것이 이름의 일부인 메뉴를 찾는다(예: "에이드").
export function searchMenu(query: string): MenuId[] {
  const q = squash(query)
  if (q === '') return []
  const matched = menuIds.map((id) => {
    const terms = [menuText[id].name, ...(menuAliases[id] ?? [])].map(squash)
    return Math.max(0, ...terms.filter((term) => q.includes(term)).map((term) => term.length))
  })
  const best = Math.max(...matched)
  const hits =
    best > 0
      ? menuIds.filter((_, i) => matched[i] === best)
      : menuIds.filter((id) => squash(menuText[id].name).includes(q))
  // 그냥 "라떼"라고만 검색해도 "~ 오트로"일 수 있으니 오트 라떼를 후보에 남긴다
  if (hits.length === 1 && hits[0] === 'latte' && !q.includes(squash(menuText.latte.name))) hits.push('oat_latte')
  return hits
}

function describeMenu(id: MenuId) {
  const menu: Menu = menus.find((m) => m.id === id)!
  return { menuId: id, name: menuText[id].name, temps: menu.temps }
}

export type ToolRun = { response: Record<string, unknown>; step: TraceStep }

// 조회 도구 하나를 실행한다. 모르는 도구나 잘못된 인자면 오류를 모델에게 돌려주고 기록하지 않는다.
export function runTool(name: string, args: Record<string, unknown>, stock: Stock): ToolRun | { response: { error: string } } {
  if (name === 'search_menu') {
    const hits = searchMenu(String(args.query ?? ''))
    return {
      response: { matches: (hits.length > 0 ? hits : menuIds).map(describeMenu) },
      step: { tool: 'search_menu', menuIds: hits },
    }
  }

  if (name === 'flag_low_stock') {
    const low = lowStock(stock)
    return { response: { low }, step: { tool: 'flag_low_stock', ingredients: low } }
  }

  const menu: Menu | undefined = menus.find((m) => m.id === args.menuId)
  if (!menu) return { response: { error: 'unknown menu' } }
  const menuId = menu.id as MenuId

  if (name === 'check_stock') {
    const base = defaultOptions(menu)
    const temp = menu.temps.find((t) => t === args.temp) ?? (menu.temps.includes(base.temp) ? base.temp : menu.temps[0])
    const size = args.size === 'large' ? 'large' : 'regular'
    const sweetness = sweetnessLevels.find((s) => s === args.sweetness) ?? base.sweetness
    const lines = resolveOrder(menu, { ...base, temp, size, sweetness }, stock)
    const status = statusOf(lines)
    const soldOut = lines.filter((l) => !isAvailable(l.id, stock)).map((l) => l.id)
    const counted = lines.filter((l) => l.state === 'ok' && !('alwaysAvailable' in ingredients[l.id]))
    const servings = status === 'ok' ? Math.min(...counted.map((l) => stock[l.id])) : undefined
    return {
      response: { status, soldOut, servings },
      step: { tool: 'check_stock', menuId, status, soldOut, ...(servings !== undefined && { servings }) },
    }
  }

  if (name === 'find_substitute') {
    const ingredient = String(args.ingredientId) as IngredientId
    if (!(ingredient in ingredients)) return { response: { error: 'unknown ingredient' } }
    const candidates = menu.nonSubstitutable?.includes(ingredient) ? [] : (substitutions[ingredient] ?? [])
    const substitute = candidates.find((c) => isAvailable(c.id, stock))?.id
    return {
      response: { substitute: substitute ?? null },
      step: { tool: 'find_substitute', ingredient, ...(substitute && { substitute }) },
    }
  }

  return { response: { error: 'unknown function' } }
}
