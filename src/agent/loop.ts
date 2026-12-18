// 에이전트 루프: 모델이 부른 함수를 실행해 돌려주고, 끝내는 함수가 나오면 결과를 만든다.
// 모델 호출은 인자로 받는다(테스트는 가짜 모델을 넣는다).
import type { Content } from '@google/genai'
import type { Stock } from '../data/stock'
import {
  rejectReasons,
  skippableRequests,
  type AgentOutcome,
  type AgentResult,
  type RejectReason,
  type TraceStep,
} from '../logic/order'
import { markOfferHot } from '../logic/offerHot'
import { runTool } from './tools'
import { isComplete, validateDrinks } from './validate'

export type ModelCall = { id?: string; name: string; args: Record<string, unknown> }
export type ModelTurn = { content: Content; calls: ModelCall[] }
export type Generate = (contents: Content[]) => Promise<ModelTurn>

export type AgentInput = { text: string; stock: Stock; hasOrder: boolean }

export const MAX_TURNS = 6

// 끝내는 함수면 결과를, 아니면 undefined
function finish(call: ModelCall, input: AgentInput, trace: TraceStep[]): AgentOutcome | undefined {
  if (call.name === 'complete_order') {
    trace.push({ tool: 'complete_order' })
    if (input.hasOrder) return { kind: 'complete' }
    trace.push({ tool: 'check', result: 'reject' })
    return { kind: 'reject', reason: 'not_order' }
  }
  if (call.name !== 'submit_order' && call.name !== 'ask_staff') return undefined

  if (call.name === 'ask_staff') trace.push({ tool: 'ask_staff' })
  const reject = (reason: RejectReason): AgentOutcome => {
    trace.push({ tool: 'check', result: 'reject' })
    return { kind: 'reject', reason }
  }

  // 빼고 진행할 수 있는 요청(휘핑)은 알려만 주고, 그 밖의 지원하지 않는 요청은 주문 전체를 거부한다
  const unsupported = Array.isArray(call.args.unsupported) ? call.args.unsupported : []
  const skipped = skippableRequests.filter((r) => unsupported.includes(r))
  const blocking = unsupported.find((r) => !skippableRequests.some((s) => s === r))
  if (blocking !== undefined) return reject(rejectReasons.find((r) => r === blocking) ?? 'other')

  const result = validateDrinks(call.args.drinks, input.text)
  if ('reject' in result) return reject(result.reject)
  const notice = skipped.length > 0 ? { skipped } : {}

  // 되물을지는 모델이 아니라 코드가 정한다
  const drinks = markOfferHot(result.drinks, input.stock)
  const offering = drinks.some((d) => d.offerHot)
  if (drinks.every(isComplete) && !offering) return { kind: 'order', drinks: drinks.filter(isComplete), ...notice }

  if (call.name !== 'ask_staff' && !drinks.every(isComplete)) trace.push({ tool: 'check', result: 'ask' })
  if (offering) trace.push({ tool: 'check', result: 'offer_hot' })
  return { kind: 'ask', drinks, ...notice }
}

export async function runAgent(input: AgentInput, generate: Generate): Promise<AgentResult> {
  const contents: Content[] = [{ role: 'user', parts: [{ text: input.text }] }]
  const trace: TraceStep[] = []

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const { content, calls } = await generate(contents)
    if (calls.length === 0) break

    // 조회 도구를 먼저 모두 실행하고, 끝내는 함수는 그다음에 처리한다
    const responses: NonNullable<Content['parts']> = []
    const endings: ModelCall[] = []
    for (const call of calls) {
      if (['submit_order', 'ask_staff', 'complete_order'].includes(call.name)) {
        endings.push(call)
        continue
      }
      const run = runTool(call.name, call.args, input.stock)
      if ('step' in run) trace.push(run.step)
      responses.push({ functionResponse: { id: call.id, name: call.name, response: run.response } })
    }

    if (endings.length > 0) return { ...finish(endings[0], input, trace)!, trace }
    // "부족한 거 있어?"는 조회만 하면 끝난다
    if (calls.every((c) => c.name === 'flag_low_stock')) return { kind: 'low_stock', trace }

    // 모델이 준 content를 그대로 돌려보내야 thought signature가 유지된다
    contents.push(content, { role: 'user', parts: responses })
  }
  throw new Error('agent: no final function call')
}
