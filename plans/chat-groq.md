# Chat interface with a real AI API (Groq)

Source: ai-engineering-syllabus/content/projects/chat-interface-real-ai-api/README.es.md
Last updated: 2026-12-07

## Stage 0 — Repo and context
Output: public repo, gitflow branches, `context.md`, `plans/chat-groq.md`
Commit: 7e434cf docs: add context.md and kanban plan for stage 0

### To do

### Doing

### Done
- [x] T0.1 Create the public GitHub repo and gitflow branches — `gh repo view` reports PUBLIC; `git branch` lists `develop`, `feature/groq-chat`, `main`; nothing pushed yet
- [x] T0.2 Write `context.md` — sections User, Flow, Architecture, Decisions (server proxy, Llama model via `GROQ_MODEL`, secrets, errors, persistence), Metrics definition, Risks, Out of scope
- [x] T0.3 Create the board and start the dashboard — `GET /api/plans` lists `chat-groq` with 45 cards in 8 stages (3 done after this stage), `"warnings":[]`, http://127.0.0.1:3500/

## Stage 1 — Setup
Output: Next.js project, `.env.example` without secrets, base folders
Commit: fd551ac chore: scaffold Next.js 16 project with env example

### To do

### Doing

### Done
- [x] T1.1 Scaffold with `create-next-app` — `create-next-app@16 --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm` run in a scratch dir (the tool rejects folders with `context.md`/`plans/`) and copied in; no starter template. next 16.5.1, react 19.3.1, tailwindcss 4.3.3
- [x] T1.2 Verify the dev server — `npm run dev -p 3100` returned HTTP 200 on `http://localhost:3100/`; process stopped by PID, port 3100 free
- [x] T1.3 Add `.env.example` and protect real env files — `.env.example` has `GROQ_API_KEY=` and `GROQ_MODEL=` empty, with a note not to use `NEXT_PUBLIC_`; the scaffold's `.env*` rule also hid the example, so `!.env.example` was added; `git check-ignore`: `.env.local` ignored (yes), `.env.example` ignored (no)
- [x] T1.4 Create base folders — `ls -d src/app src/components src/hooks src/lib src/types` lists all five (empty ones are not tracked by git until they get files)
- [x] T1.5 Pass lint and build — `npm run lint` exit 0, `npm run build` exit 0, `npx tsc --noEmit` exit 0; the starter SVGs and the demo page were removed (minimal placeholder page, replaced in stage 2)

## Stage 2 — Layout from v0
Output: static chat layout with message list, input and token stats panel
Commit: pending

### To do

### Doing

### Done
- [x] T2.1 Generate the initial layout with v0 — the developer generated it at v0.dev and pasted `app/page.tsx` and `components/chat-workspace.tsx`; kept verbatim in `docs/v0-output.md`; prompt and the list of changes recorded in `context.md`. v0 did not export `components/ui/*` or its stylesheet, and the MCP of v0 could not be used in this session
- [x] T2.2 Adapt the generated code — `package.json` and `package-lock.json` unchanged (`git diff` is empty), dependencies are still `next`, `react`, `react-dom`; grep of `src` finds no `lucide`, `radix`, `style=`, `any`, `as`, `console.`, `eslint-disable`, `NEXT_PUBLIC`, `fetch(` or `localStorage`; the shadcn `ui/*` imports, icons and custom CSS classes became Tailwind and inline SVGs
- [x] T2.3 Build the static chat UI — 10 components plus `icons.tsx` (11 files in `src/components`, largest 60 lines), `src/types/chat.ts`, sample data in `src/lib/sampleChat.ts` (to delete in stage 4); 375px and 1280px screenshots reviewed: user and assistant messages differ by label, alignment and colour, usage panel shows total 600 with a `<progress>` and the last-reply rows; clear button reads "Borrar conversación"; the agent's Playwright run recorded 20 same-origin requests and none to `/api/chat` or an external host
- [x] T2.4 Responsive check at 375/768/1280 — `scrollWidth` equals the viewport at the three widths, exactly one h1, one `main`, one `section`, one `aside`; at 375 the usage panel sits below the conversation, from lg it is a second column; Enter does not add a newline and Shift+Enter does; send is disabled when empty
- [x] T2.5 Pass lint and build — `npm run lint`, `npm run build`, `npx tsc --noEmit` exit 0 (lead re-run); `globals.css` no longer has the dark-mode override or Arial, `layout.tsx` no longer loads an unused font
- [x] T2.6 Port the v0 look — the developer downloaded the v0 project ZIP; its `globals.css` and `layout.tsx` were read as data (nothing run); palette, Geist fonts and proportions rebuilt with Tailwind 4 utilities, no new dependency (`package.json` diff empty); `lint`, `tsc`, `build` exit 0 (lead re-run); 375px and 1280px screenshots reviewed (700px+ columns, sidebar stacks under 760px); no `style=`, `any`, `as`, `lucide`, `radix` in `src`; invented v0 texts (brand, status badges) not ported

## Stage 3 — Groq client (server route)
Output: `src/app/api/chat/route.ts` calling Groq with `fetch`
Commit: pending

### To do
- [ ] T3.1 Define types — `ChatMessage`, `Usage`, `ChatApiResponse` in `src/types`, no `any`
- [ ] T3.2 Server route that calls Groq with manual `fetch` — `Authorization: Bearer` from `process.env.GROQ_API_KEY` and `Content-Type: application/json`, no SDK
- [ ] T3.3 Validate the request body — rejects a non-array, bad roles, empty content and oversized input with a 400 and a readable message
- [ ] T3.4 Map upstream errors to friendly messages — 401, 429, 5xx and network failure return a readable message and never the key or the raw upstream body
- [ ] T3.5 Return reply, usage and metrics — response has content, prompt/completion/total tokens, model name, latency in ms and tokens per second
- [ ] T3.6 Test the route against a mock upstream — success, 401, 429, 500 and timeout cases, with the request headers and body asserted
- [ ] T3.7 Live smoke call with the developer's key — one real call to `qwen/qwen3.8-27b` succeeds and returns `usage` (key read from the environment, never printed)
- [ ] T3.8 Prove the key is not in the client bundle — grep of `.next/static` finds neither the key nor `GROQ_API_KEY`; lint and build exit 0

### Doing

### Done

## Stage 4 — Chat state and conversation
Output: working chat against the route, with loading and error states
Commit: pending

### To do
- [ ] T4.1 Send messages with `async/await` — `fetch('/api/chat')` awaited in a handler, input cleared after send
- [ ] T4.2 Manage messages and input with `useState` — user and assistant messages are visually distinct
- [ ] T4.3 Send the full history on every call — request bodies of 3 consecutive turns contain 1, 3 and 5 messages
- [ ] T4.4 Show a "thinking…" state while waiting — `useState` loading flag; send is disabled while pending
- [ ] T4.5 Show readable errors — 401, 429, 500 and network failure render a clear message and the app keeps working
- [ ] T4.6 Encapsulate logic in a `useChat` hook — components stay presentational
- [ ] T4.7 Lint, build and browser test — all exit 0 and the flows pass against the mock

### Doing

### Done

## Stage 5 — Token usage and metrics
Output: usage panel with session totals and extra metrics
Commit: pending

### To do
- [ ] T5.1 Accumulate prompt, completion and total tokens — after 3 mocked replies the totals equal the sum of the 3 `usage` objects
- [ ] T5.2 Show the three totals in the panel — values in the DOM match the accumulated state
- [ ] T5.3 Show extra metrics — model name, response time and tokens per second of the last reply
- [ ] T5.4 Handle a reply without `usage` — totals do not become NaN and the UI does not crash
- [ ] T5.5 Lint, build and browser test — all exit 0

### Doing

### Done

## Stage 6 — Session persistence
Output: history and totals survive a page reload, with a clear button
Commit: pending

### To do
- [ ] T6.1 Load from `localStorage` in `useEffect` on mount — after a reload the messages and totals are back
- [ ] T6.2 Save after every change — storage holds the latest messages and usage totals
- [ ] T6.3 Do not wipe storage on first render — a reload with saved data keeps it (the save effect does not run before the load)
- [ ] T6.4 "Borrar conversación" button — clears state and the storage key, the UI returns to the empty state
- [ ] T6.5 Survive corrupt storage — invalid JSON is ignored without crashing
- [ ] T6.6 Lint, build and reload test — all exit 0

### Doing

### Done

## Stage 7 — Quality, review and delivery
Output: reviewed repo, public, merged to `main`
Commit: pending

### To do
- [ ] T7.1 README — setup, env variables, architecture and the security note about the key
- [ ] T7.2 Secret scan — no key pattern in the working tree or in `git log -p`; `.env.local` never tracked
- [ ] T7.3 Run `code-reviewer` on the diff — no critical or high findings left
- [ ] T7.4 Responsive and accessibility pass — 375/768/1280 screenshots reviewed, labelled input, live region for new messages
- [ ] T7.5 Push, PR to `develop`, merge to `main` — developer confirms the push; `main` and `develop` have identical trees
- [ ] T7.6 Update the workspace `AGENTS.md` — project, commits, caveats and pending platform steps recorded

### Doing

### Done
