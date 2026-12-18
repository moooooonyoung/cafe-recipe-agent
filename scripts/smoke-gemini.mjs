// 실제 키로 함수 호출 왕복을 확인하는 스크립트(API를 2번 호출한다. npm run check에는 들어가지 않는다).
// 실행: node --env-file=.env.local scripts/smoke-gemini.mjs
import { FunctionCallingConfigMode, GoogleGenAI } from '@google/genai'

const model = process.env.GEMINI_MODEL
if (!process.env.GEMINI_API_KEY || !model) throw new Error('GEMINI_API_KEY와 GEMINI_MODEL이 필요하다')

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

const config = {
  tools: [
    {
      functionDeclarations: [
        {
          name: 'search_menu',
          description: '손님이 말한 음료 이름으로 메뉴 id를 찾는다',
          parametersJsonSchema: {
            type: 'object',
            properties: { query: { type: 'string' } },
            required: ['query'],
          },
        },
      ],
    },
  ],
  // ANY: 글로 답하지 않고 반드시 함수를 호출하게 한다
  toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY } },
}

async function call(contents) {
  const started = performance.now()
  const response = await ai.models.generateContent({ model, contents, config })
  const calls = response.functionCalls ?? []
  console.log(`${Math.round(performance.now() - started)}ms`, JSON.stringify(calls.map((c) => [c.name, c.args])))
  if (calls.length === 0) throw new Error('함수 호출이 없다')
  return response
}

console.log('model:', model)
const contents = [{ role: 'user', parts: [{ text: '아아 한 잔 주세요' }] }]
const first = await call(contents)

// 모델이 준 content를 그대로 돌려보내야 thought signature가 유지된다
contents.push(first.candidates[0].content)
contents.push({
  role: 'user',
  parts: first.functionCalls.map((c) => ({
    functionResponse: { id: c.id, name: c.name, response: { menuIds: ['americano'] } },
  })),
})
await call(contents)
console.log('함수 호출 왕복 성공')
