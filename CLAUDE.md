# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Project 1 (the rule-based guide) is finished and tagged `p1-submit`. Project 2 adds natural-language ordering through a Gemini agent. `PLAN-P2.md` is the source of truth: read it before building anything, and keep it updated if a decision changes. `PLAN.md` is the Project 1 design and still applies wherever `PLAN-P2.md` doesn't override it. Deadline is 2026-12-20, solo project: features are done by the evening of 12/19, and 12/20 is only light tuning, README, and video. Check `git log` for how far the steps have progressed.

## Working rules

- Implement in the step order given in `PLAN-P2.md` §3.
- When a step is done, run `npm run check` (type-check, tests, build) and show the user the results first, then commit.
- Keep the code simple enough that the author can explain it themselves.
- Create and edit files with the file tools (Write/Edit), not shell commands (heredocs, `sed`, scripts that rewrite files).

## Commands

Node is installed through nvm, so a non-interactive shell needs `. ~/.nvm/nvm.sh` first.

- `npm run dev`: Vite dev server
- `npm run build`: type-check (`tsc`) then production build into `dist/`
- `npm run check`: type-check (`tsc --noEmit`), run all Vitest tests, production build, a scan of `dist/` for the API key and SDK (`scripts/check-dist.mjs`), then `build:api` and a load test of the function (`scripts/check-api.mjs`). Use this one to verify a change instead of running them separately.
- `npm run build:api`: bundle `src/agent/handler.ts` into `server-build/agent.js`, which the committed `api/agent.mjs` re-exports. Build output is never committed; Vercel generates it through the `vercel-build` script.
- `node --env-file=.env.local scripts/smoke-gemini.mjs`: check that the real Gemini key and model can do a function-calling round trip (2 API calls).
- `npm run eval`: score `eval/orders.json` against the real model (about 10 minutes, 100–200 API calls). Results go to `eval/results/` and a rerun resumes; `-- --only N01,S07` reruns some cases.
- `npm test`: run all Vitest tests once; `npm run test:watch` for watch mode
- Single test file: `npx vitest run src/i18n/i18n.test.ts`; by test name: `npx vitest run -t "<name>"`

## What this is

A Korean-language drink recipe guide for cafe part-timers, used on a landscape tablet (touch-only) in a busy store. Readability and tap speed matter more than features. It must also work with a mouse on a laptop, because demos may happen there.

Project 2: staff type an order in natural language and a Gemini agent picks tools. The LLM only chooses menus and options; every amount, status, and substitute comes from `src/logic` and the data files. Voice input and editing screens are out of scope.

## Agent constraints (from PLAN-P2.md)

- Use `@google/genai`. The model name comes from `GEMINI_MODEL`, read in one place.
- `GEMINI_API_KEY` lives only in `.env.local` and Vercel environment variables. It never reaches browser code, and never gets a `VITE_` prefix. The browser calls the Vercel function `/api/agent`.
- Validate LLM output against a schema and reject unknown menus or options. If temperature or size is missing, ask back instead of guessing.
- Text written by the LLM is never shown on screen; screen text comes from i18n and data, including the agent activity panel.
- `npm run check` never calls the API (the agent loop takes the model call as an argument). Scoring runs separately and must stay under 15 requests per minute.

## Architecture constraints (from PLAN.md)

- **Pure rules layer, separate from UI.** Option-to-quantity calculation, menu/option status (정상 / 대체 필요 / 제조 불가), and substitution suggestion are pure functions with Vitest tests. Screens only render their results.
- **Option interpretation is a seam.** Buttons produce an "option object" (온도, 사이즈, 샷 추가, 당도). The agent's free-text input must produce the same object without touching the option rules.
- **Stock is a number of servings left per ingredient** (0 = 품절; water is always available). Completing one drink subtracts 1 from each ingredient it used. It is kept in `localStorage`, with a reset-to-default button. Deduction, multi-drink planning, and the low-stock list are in `src/logic/inventory.ts`.
- **Recipe data is hand-authored, not computed.** Steps exist once per menu × temperature. Ingredient amounts hold regular and large values explicitly, with no scaling math. A menu may override steps for large only where they really differ. Step sentences reference ingredients (`{에스프레소}`) rather than hardcoding numbers.
- **Substitutions are defined per ingredient** as an ordered candidate list with a short note each. Menus may mark specific ingredients as non-substitutable. Cancelling a suggestion advances to the next candidate. No candidates left, all candidates sold out, or a non-substitutable ingredient sold out means 제조 불가.
- **Menu card status** is computed from default options. If the default fails but another option works, show 대체 필요 rather than 제조 불가. The yellow badge always carries a short reason (e.g. `얼음 품절 · HOT만 가능`). The option screen recomputes on every choice and disables impossible choices with the reason.
- **i18n-ready.** UI strings and name/step text live in per-language files (Korean first). Ids, amounts, and temperatures live in language-independent data.
- **Keep dependencies minimal.** No routing library (screen state in React state), no state library, plain CSS, light mode only.

## UI rules

- Touch targets at least 48px (prefer 56px). Exception (owner decision): 44px in the order slip when it has 4+ rows, so 10 drinks fit on one screen. Landscape tablet is primary; portrait and phone are out of scope.
- Ice is blue with the text `ICE ❄️`; hot is orange with `HOT 🔥`. Never rely on color alone.
- Red is reserved for warnings (품절 / 제조 불가). Yellow is for the 대체 필요 badge.
- The guide screen shows a large option summary at the top, ingredients on the left, steps on the right. Tapping a step toggles its checkmark, and tapping again undoes it. Substituted ingredients get a visible badge.

## Testing conventions

- Test names are Korean scenario sentences (e.g. `오트밀크 품절이면 우유를 제안한다`).
- Data-validation tests are required. Substitute ids must exist, every recipe must have its required fields, step placeholders must refer to that recipe's ingredients, and non-substitutable markers must refer to real ingredients.
- Screens are checked by eye against the checklist in `PLAN.md` §4 (tablet landscape and laptop sizes). There are no UI tests.

## Data caveats

Data values carry a source comment. `근무 경험 기준` means it comes from the author's own cafe work (a value they were unsure of is marked `추정`). `샘플 값` means a placeholder Claude made up, including the `PLAN.md` §6 items marked `[샘플 값]` (menu lineup, syrup pumps per sweetness level, default options) and the default servings and low-stock threshold in `PLAN-P2.md` §1. Sample values stay placeholders until the owner reviews them against the real store, so don't treat them as final. `검토에서 정함` means the owner reviewed it and decided it themselves (e.g. the substitution rules). Don't change a `근무 경험 기준` or `검토에서 정함` value without asking.
