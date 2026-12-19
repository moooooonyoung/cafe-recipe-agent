// 배포되는 함수(api/agent.mjs)를 Node로 직접 불러 본다. import가 깨지면 여기서 실패한다. API는 부르지 않는다.
import handler from '../api/agent.mjs'

const response = await handler.fetch(new Request('http://localhost/api/agent'))
const body = await response.json()

if (response.status !== 200 || body.ok !== true) {
  console.error('api 검사 실패:', response.status, JSON.stringify(body))
  process.exit(1)
}
console.log('api 검사 통과: 함수가 불러와지고 ok:true를 돌려준다')
