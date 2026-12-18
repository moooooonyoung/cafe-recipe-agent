// 브라우저에 내려가는 빌드 결과(dist)에 API 키나 Gemini SDK가 없는지 검사한다.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const forbidden = [/GEMINI_API_KEY/, /generativelanguage\.googleapis/, /AIza[0-9A-Za-z_-]{30}/]

// 로컬에 .env.local이 있으면 실제 키 값도 찾는다(값은 출력하지 않는다)
const env = existsSync('.env.local') ? readFileSync('.env.local', 'utf8') : ''
const key = env.match(/^GEMINI_API_KEY=["']?([^"'\s]+)/m)?.[1]

const files = readdirSync('dist', { recursive: true })
  .map((name) => join('dist', name))
  .filter((path) => statSync(path).isFile())

const bad = files.filter((path) => {
  const text = readFileSync(path, 'utf8')
  return forbidden.some((pattern) => pattern.test(text)) || (key && text.includes(key))
})

if (files.length === 0 || bad.length > 0) {
  console.error('dist 검사 실패:', bad.length > 0 ? bad.join(', ') : '빌드 결과가 없다')
  process.exit(1)
}
console.log(`dist 검사 통과: 파일 ${files.length}개에 API 키와 SDK가 없다`)
