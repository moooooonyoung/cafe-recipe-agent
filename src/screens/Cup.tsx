// 음료 한 잔의 그림: 재료를 넣는 순서대로 아래부터 쌓는다. 층 높이는 보기 좋게 정한 값이고 실제 양이 아니다.
import { useId } from 'react'
import type { IngredientId } from '../data/ingredients'
import type { MenuId } from '../data/menus'
import type { Options, Temperature } from '../data/types'
import { ingredientNames, menuText, strings } from '../i18n'
import { cupContents, cupLayers } from './cupLayers'
import './Cup.css'

export type CupLine = { id: IngredientId; use?: IngredientId; out?: boolean }

// 층의 색(재료 색)과 상대 높이. dark는 흰 글자를 쓰는 층이다.
const looks: Partial<Record<IngredientId, { color: string; height: number; dark?: true }>> = {
  espresso: { color: '#4a2a18', height: 1.5, dark: true },
  milk: { color: '#f6efe0', height: 3 },
  oat_milk: { color: '#eadbb8', height: 3 },
  soy_milk: { color: '#efe3bd', height: 3 },
  water: { color: '#d8edf6', height: 3 },
  hot_water: { color: '#e8d28a', height: 2 }, // 우린 차
  sparkling_water: { color: '#e3f4f1', height: 3 },
  ice: { color: '#c4def5', height: 2.4 },
  syrup: { color: '#e3b155', height: 1 },
  vanilla_syrup: { color: '#f0d58c', height: 1 },
  chocolate_sauce: { color: '#5d3423', height: 1.2, dark: true },
  matcha_powder: { color: '#8fb14e', height: 1.2 },
  strawberry_puree: { color: '#ee92a6', height: 1.5 },
  lemon_syrup: { color: '#f5dc4f', height: 1.3 },
  grapefruit_syrup: { color: '#f4a27c', height: 1.3 },
  chamomile_teabag: { color: '#d9c477', height: 1.2 },
}

const TOP = 34 // 빨대·김이 들어가는 자리
const BOTTOM = 270

// 아이스는 빨대를 꽂은 긴 컵, 핫은 손잡이 달린 머그: 색을 못 봐도 구분된다
const shapes: Record<Temperature, string> = {
  ice: 'M14 34 H186 L168 270 H32 Z',
  hot: 'M14 60 H170 V246 Q170 270 146 270 H38 Q14 270 14 246 Z',
}

type Props = {
  menuId: MenuId
  options: Options
  lines: readonly CupLine[]
  mini?: boolean // 메뉴 카드용: 글자 없이 작게
}

export default function Cup({ menuId, options, lines, mini }: Props) {
  const clip = useId()
  const { temp } = options
  const layers = cupContents(cupLayers(menuId, options, lines))
  const name = (id: IngredientId) => (id === 'hot_water' ? strings.guide.brewedTea : ingredientNames[id])
  const top = temp === 'ice' ? TOP + 14 : 74
  const total = layers.reduce((sum, line) => sum + (looks[line.use ?? line.id]?.height ?? 1), 0)
  const label = `${menuText[menuId].name} ${strings.temp[temp]}: ${layers.map((l) => name(l.use ?? l.id)).join(', ')}`

  let bottom = BOTTOM
  const bands = layers.map((line) => {
    const id = line.use ?? line.id
    const look = looks[id] ?? { color: '#ddd', height: 1 }
    const height = ((BOTTOM - top) * look.height) / total
    bottom -= height
    return { line, id, look, y: bottom, height }
  })

  return (
    <svg
      className={mini ? 'cup cup--mini' : 'cup'}
      viewBox="0 0 200 280"
      {...(mini ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
    >
      <clipPath id={clip}>
        <path d={shapes[temp]} />
      </clipPath>
      {temp === 'ice' && <path className="cup__straw" d="M118 66 L146 6" />}
      {temp === 'hot' && <path className="cup__steam" d="M62 48 q-12 -12 0 -22 t0 -22 M112 48 q-12 -12 0 -22 t0 -22" />}
      <path className="cup__empty" d={shapes[temp]} />
      <g clipPath={`url(#${clip})`}>
        {bands.map(({ line, id, look, y, height }) => (
          <g key={line.id}>
            <rect className="cup__band" x="0" y={y} width="200" height={height} fill={look.color} />
            {id === 'ice' &&
              [36, 82, 128].map((x, i) => (
                <rect key={x} className="cup__cube" x={x} y={y + (i % 2 ? height * 0.3 : height * 0.1)} width="34" height={height * 0.6} rx="6" />
              ))}
            {line.out && <rect className="cup__out" x="20" y={y + 3} width="156" height={height - 6} />}
            {!mini && (
              <text className={look.dark ? 'cup__label cup__label--light' : 'cup__label'} x={temp === 'ice' ? 100 : 92} y={y + height / 2}>
                {name(id)}
              </text>
            )}
          </g>
        ))}
      </g>
      <path className="cup__outline" d={shapes[temp]} />
      {temp === 'hot' && <path className="cup__outline" d="M170 108 h6 a26 34 0 0 1 0 90 h-6" />}
    </svg>
  )
}
