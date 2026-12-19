// Vercel 함수. 본체(../server-build/agent.js)는 빌드할 때 `npm run build:api`가 만들며 커밋하지 않는다.
export { default } from '../server-build/agent.js'
