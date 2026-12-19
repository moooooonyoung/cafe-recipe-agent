/// <reference types="node" />
// `npm run eval`: 평가셋을 실제 모델로 채점한다. `-- --only N01,S07`로 일부만 다시 돌린다.
// `-- --set holdout`은 eval/holdout.json을 채점하고 결과를 따로 적는다.
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createGemini, geminiEnv } from '../src/agent/gemini'
import { runAgent, type Generate } from '../src/agent/loop'
import { parseStock } from '../src/logic/stockStorage'
import { matches, summarize, violations, type Case, type Run } from './grade'

const INTERVAL_MS = 4500 // 분당 15회를 넘지 않게
const RETRY_WAITS_MS = [10_000, 30_000, 60_000]

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const arg = (name: string) => {
  const i = process.argv.indexOf(name)
  return i > 0 ? process.argv[i + 1] : undefined
}
const set = arg('--set') ?? 'orders'
const cases = JSON.parse(readFileSync(`eval/${set}.json`, 'utf8')) as Case[]

// 모델이나 에이전트 코드(프롬프트, 검증, 데이터)가 바뀌면 새 파일에 처음부터 기록한다
const { model = 'unknown' } = geminiEnv()
const version = createHash('sha256').update(readFileSync('server-build/agent.js')).digest('hex').slice(0, 8)
const file = `eval/results/${set === 'orders' ? '' : `${set}-`}${model}-${version}.jsonl`

const runs = new Map<string, Run>()
if (existsSync(file)) {
  for (const line of readFileSync(file, 'utf8').split('\n').filter(Boolean)) {
    const run = JSON.parse(line) as Run
    runs.set(run.id, run)
  }
}

class ApiFailure extends Error {}

const gemini = createGemini()
let lastCall = 0
let ms = 0 // 지금 주문의 실제 응답 시간(호출 간격 대기와 실패·재시도는 뺀다)

const throttled: Generate = async (contents) => {
  for (let attempt = 0; ; attempt++) {
    await sleep(Math.max(0, lastCall + INTERVAL_MS - Date.now()))
    lastCall = Date.now()
    try {
      const turn = await gemini(contents)
      ms += Date.now() - lastCall
      return turn
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      if (attempt >= RETRY_WAITS_MS.length) throw new ApiFailure(message)
      console.log(`  API 오류, ${RETRY_WAITS_MS[attempt] / 1000}초 뒤 재시도: ${message.slice(0, 120)}`)
      await sleep(RETRY_WAITS_MS[attempt])
    }
  }
}

const only = arg('--only')?.split(',')
const todo = cases.filter((c) => (only ? only.includes(c.id) : runs.get(c.id)?.text !== c.text))

mkdirSync('eval/results', { recursive: true })
console.log(`${file}: ${todo.length}건 실행`)

for (const c of todo) {
  ms = 0
  const input = { text: c.text, stock: parseStock(c.stock ?? {}), hasOrder: false }
  let run: Run
  try {
    const result = await runAgent(input, throttled)
    run = { id: c.id, text: c.text, ms, result }
  } catch (error) {
    // API가 안 되면 기록하지 않고 멈춘다. 다시 실행하면 여기부터 이어서 한다.
    if (error instanceof ApiFailure) {
      console.log(`${c.id} API 오류로 중단: ${error.message.slice(0, 200)}`)
      break
    }
    run = { id: c.id, text: c.text, ms, error: String(error) }
  }
  runs.set(c.id, run)
  appendFileSync(file, `${JSON.stringify(run)}\n`)

  const ok = matches(c, run.result)
  console.log(`${ok ? '통과' : '실패'} ${c.id} ${ms}ms ${c.text}`)
  if (!ok) {
    const { trace: _, ...outcome } = run.result ?? { trace: [], error: run.error }
    console.log(`  기대 ${JSON.stringify(c.expect)}\n  실제 ${JSON.stringify(outcome)}`)
  }
  if (c.type === 'soldout') for (const v of violations(c, run.result)) console.log(`  위반 ${v}`)
}

const s = summarize(cases, runs)
console.log(`
${set}: 채점 ${s.done}/${cases.length}건
1. 일반 주문 ${s.normal.passed}/${s.normal.total} (기준 90% 이상)
2. 품절 위반 ${s.soldout.violations}건 (기준 0건), 정답 일치 ${s.soldout.passed}/${s.soldout.total}
3. 정보 누락 ${s.missing.passed}/${s.missing.total} (기준 모두)
5. 평균 응답 ${(s.averageMs / 1000).toFixed(1)}초 (기준 8초 이내)
실패: ${s.failed.join(', ') || '없음'}`)
