/// <reference types="node" />
// Gemini 연결. API 키와 모델 이름(GEMINI_MODEL)은 여기에서만 읽는다. 서버 전용.
import { FunctionCallingConfigMode, GoogleGenAI } from '@google/genai'
import type { Generate } from './loop'
import { systemPrompt } from './prompt'
import { declarations } from './tools'

export function geminiEnv() {
  return { apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL }
}

export function createGemini(): Generate {
  const { apiKey, model } = geminiEnv()
  if (!apiKey || !model) throw new Error('GEMINI_API_KEY와 GEMINI_MODEL이 필요하다')
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 15_000 } })

  return async (contents) => {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0,
        tools: [{ functionDeclarations: declarations }],
        // ANY: 글로 답하지 않고 반드시 함수를 호출하게 한다
        toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY } },
      },
    })
    const content = response.candidates?.[0]?.content ?? { role: 'model', parts: [] }
    const calls = (response.functionCalls ?? []).map((c) => ({ id: c.id, name: c.name ?? '', args: c.args ?? {} }))
    return { content, calls }
  }
}
