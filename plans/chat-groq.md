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
Commit: 37bd007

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
Commit: 2d6c58b

### To do

### Doing

### Done
- [x] T3.2 Server route that calls Groq with manual `fetch` — `src/app/api/chat/route.ts` (30 lines) plus `src/lib/groqClient.ts`: global `fetch` to `{base}/chat/completions` with `Authorization: Bearer` and `Content-Type: application/json`, key from `process.env.GROQ_API_KEY` read per request, no SDK, `package.json` dependencies unchanged (only the `test:route` script was added)
- [x] T3.3 Validate the request body — `src/lib/chatRequest.ts`: non-array, bad or missing role, empty or non-string content, 4001 chars, last message from assistant, 41 messages and malformed JSON return 400 with a readable message; 4000 chars and 40 messages are accepted (covered by the test script)
- [x] T3.4 Map upstream errors to friendly messages — `src/lib/groqErrors.ts`: 401 and 403 give 502 key rejected, 429 stays 429, other 4xx and 5xx give 502, timeout and network give 504, client abort 499; the test script asserts no response contains the fake key, the raw upstream body or the reasoning text
- [x] T3.5 Return reply, usage and metrics — response is `{ content, usage: { prompt, completion, total }, model, latencyMs, tokensPerSecond }`; content comes only from `choices[0].message.content`; tokens per second uses Groq `completion_time` and falls back to measured time, null when there are no completion tokens
- [x] T3.6 Test the route against a mock upstream — `npm run test:route` (31 cases, lead re-run exit 0): mock Groq on `node:http` against `next start`, headers and body asserted, success, 401, 403, 429, 400, 500, malformed 200 bodies, hang, unreachable, client abort, missing key; the agent showed it fails with exit 1 when an assertion is broken on purpose. Weak point: the abort case only checks that the client fetch rejects
- [x] T3.7 Live smoke call with the developer's key — one real call through `next dev` to `qwen/qwen3.8-27b` returned HTTP 200 with the expected fields, usage 19/2/21, 521 ms, about 116 tokens per second, reply "ok"; the key came from `.env.local` read by Next and was never printed. The lead did not repeat the call to save quota
- [x] T3.8 Prove the key is not in the client bundle — after `rm -rf .next && npm run build` (lead re-run) `.next/static` has 0 files with `GROQ_API_KEY` and 0 with `gsk_`; a search of the repo for the key value outside `.env.local` finds 0 files; no `NEXT_PUBLIC_` use in code; `lint`, `tsc`, `build` exit 0
- [x] T3.1 Define types — `src/types/chat-api.ts` with `ChatRequestMessage`, `ChatRequestBody`, `ChatApiSuccess`, `ChatApiError`, `ChatApiResponse`, reusing `UsageTotals` and `LastResponseMetrics`; no `any` and no `as` in `src` or `scripts`
- [x] T3.9 Return the reply when `usage` is missing (revision after stage 5, commit in the log as "return the reply with null usage") — `parseGroqCompletion` still requires non-empty content and model (502 otherwise) but a missing or malformed `usage` now gives 200 with `usage: null` and `tokensPerSecond: null`, nothing guessed from partial data; `ChatApiSuccess.usage` is `UsageTotals | null`; `npm run test:route` now has 37 cases (lead re-run exit 0) and the agent showed it exits 1 when an assertion is broken

## Stage 4 — Chat state and conversation
Output: working chat against the route, with loading and error states
Commit: f7de9eb

### To do

### Doing

### Done
- [x] T4.2 Manage messages and input with `useState` — `useState` for messages, thinking and error in `src/hooks/useChat.ts`; user and assistant bubbles differ by label, alignment and colour (375px screenshots reviewed by the lead)
- [x] T4.3 Send the full history on every call — request bodies of 3 consecutive turns held 1, 3 and 5 messages with keys exactly `role` and `content`; in the real run the second body held 3 messages and the reply made sense in context
- [x] T4.4 Show a "thinking…" state while waiting — loading flag shown as "Thinking…" (`role=status`), send disabled while pending, indicator disappears afterwards; a late reply after "Borrar conversación" is dropped by comparing the `AbortController` ref
- [x] T4.5 Show readable errors — mock 401, 429, 500, closed server, aborted fetch, HTML on 200 and HTML on 502 each render a readable message, keep the user message, and the next send works; the lead saw the 500 case in the 375px screenshot
- [x] T4.6 Encapsulate logic in a `useChat` hook — all fetch and state logic lives in `src/hooks/useChat.ts` (106 lines) plus type guards in `src/lib/chatApiGuards.ts`; `ChatWorkspace` (63 lines) and the other components are presentational; `sampleChat.ts` deleted with no references left, usage panel shows 0 and "—" until stage 5
- [x] T4.7 Lint, build and browser test — `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run test:route` exit 0 (lead re-run); 15 browser checks passed against the mock; `scrollWidth` equals the viewport at 375, 768 and 1280; a search of the repo for the key value outside `.env.local` finds 0 files and `.next/static` has 0 matches for `GROQ_API_KEY` and `gsk_`. Real run: 2-turn conversation succeeded only after a real provider 429 and a retry (4 real calls in total); the app showed the rate-limit message correctly
- [x] T4.1 Send messages with `async/await` — `useChat.send` awaits `fetch('/api/chat')`; the draft is cleared on submit; whitespace-only input sends nothing and a double Enter or double click sends once (agent's Playwright against a mock)

## Stage 5 — Token usage and metrics
Output: usage panel with session totals and extra metrics
Commit: 75ac145

### To do

### Doing

### Done
- [x] T5.2 Show the three totals in the panel — panel shows prompt, completion and total tokens; the big number (134) and the "Total tokens" row agree; "Responses" is 3; `<progress>` max is 1 at zero totals
- [x] T5.3 Show extra metrics — "Last reply" shows model (`mock-c`), response time (0.26 s) and tokens per second (82.4) of the latest reply and they changed between replies; `tokensPerSecond` null or invalid shows "—"
- [x] T5.4 Handle a reply without `usage` — `readChatReply` in `src/lib/chatApiGuards.ts` is strict on `content` and tolerant on metrics: a body with missing, null, string, `{}`, NaN, Infinity, negative or string-valued usage keeps the message and changes no totals (9 cases in a scratchpad script, lead re-run exit 0, not in the repo). This path is defensive: the route answers 502 when Groq sends no `usage`, so such a body never reaches the client today
- [x] T5.5 Lint, build and browser test — `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run test:route` exit 0 (lead re-run); mock-only browser test, no real API calls; no NaN in the DOM, `scrollWidth` equals the viewport at 375, 768 and 1280; key not in the repo outside `.env.local` and 0 matches in `.next/static`
- [x] T5.1 Accumulate prompt, completion and total tokens — `useChat` sums `usage.prompt`, `completion` and `total` per reply; mock replies with usage 11/7/18, 29/13/42 and 53/21/74 gave 93, 41 and 134 in the DOM (the sums, lead checked the arithmetic and the 1280px screenshot); `clear()` resets totals, last reply and counter, and a reply arriving after clear changes nothing

## Stage 6 — Session persistence
Output: history and totals survive a page reload, with a clear button
Commit: 07523b2

### To do

### Doing

### Done
- [x] T6.2 Save after every change — a second effect calls `saveChat` after every change to messages, totals, last or responses; an empty conversation is stored as nothing (key removed), consistently in save and clear
- [x] T6.3 Do not wipe storage on first render — the save effect returns until `loaded` is true, and the load and `loaded` are set in one batch, so the first empty render never overwrites saved data; a second reload keeps it; the id counter resumes from the highest saved `msg-N` (ids msg-1 to msg-6, no duplicates, no key warnings); no hydration warnings with or without saved data
- [x] T6.4 "Borrar conversación" button — "Borrar conversación" calls `clear()`, which removes the storage key, resets state and aborts any request in flight; after it a reload shows the empty state; the empty state renders only when `loaded && messages.length === 0`, so a saved chat never flashes the suggestions
- [x] T6.5 Survive corrupt storage — `src/lib/chatStorage.ts` guards every storage call with try/catch and validates the parsed JSON (bad JSON, wrong shape, bad role, non-string content, empty or duplicate ids, negative or non-finite counts); 5 corrupt cases each show the empty state, drop the entry, log nothing and allow sending; `setItem` or all storage methods throwing do not crash the chat
- [x] T6.6 Lint, build and reload test — `npm run lint`, `npm run build`, `npm run test:route` exit 0 and `npx tsc --noEmit` exit 0 after the build (lead re-run on the whole tree; tsc exits 2 if `.next/types` was just deleted); mock-only browser test, no real API calls; `scrollWidth` equals the viewport at 375, 768 and 1280; key not in the repo outside `.env.local` and 0 matches in `.next/static`. One scoped `eslint-disable react-hooks/set-state-in-effect` with a reason in `useChat.ts`, the only one in `src`
- [x] T6.1 Load from `localStorage` in `useEffect` on mount — mount `useEffect` in `useChat` calls `loadChat()` and restores messages, totals, last reply and responses; after a real `page.reload` the messages and panel text are identical and the stored value is byte-identical; a new tab of the same context shows the same chat (Playwright against a mock, `next dev` in StrictMode)

## Stage 7 — Quality, review and delivery
Output: reviewed repo, public, merged to `main`
Commit: pending

### To do
- [ ] T7.5 Push, PR to `develop`, merge to `main` — developer confirms the push; `main` and `develop` have identical trees
- [ ] T7.6 Update the workspace `AGENTS.md` — project, commits, caveats and pending platform steps recorded

### Doing

### Done
- [x] T7.1 README — `README.md` rewritten: quick start, environment table, flow diagram, error table, scripts, security notes, model note, v0 origin and known limits; Node requirement (20.9+) and error statuses checked against Next's `engines` and `src/lib/groqErrors.ts`; test count and history limits updated after the last fixes
- [x] T7.2 Secret scan — lead re-run: the key value appears in 0 files outside `.env.local`, 0 times in `git log -p --all`, 0 matches of `gsk_` followed by 20 or more characters in history, 0 matches in `.next/static`; `.env.local` is not tracked and only `.env.example` is; gitleaks reported no leaks on every commit
- [x] T7.4 Responsive and accessibility pass — agent's Playwright runs at 375, 768 and 1280 px: `scrollWidth` equals the viewport at the three widths in stages 2, 4, 5, 6 and 7; lead reviewed 375px and 1280px screenshots (layout, stacked panel on mobile, two columns on desktop); accessibility: labelled textarea, `aria-live` on the message list only, `role=status` for thinking and `role=alert` for errors outside it, Enter and Shift+Enter, contrast of the muted text at least 4.5 to 1. Not tested: a real screen reader, axe, and the 768px screenshot was measured but not viewed by the lead
- [x] T7.3 Run `code-reviewer` on the diff — two `code-reviewer` passes. First: 0 critical, 2 high (chat locked by the 40-message and 4000-character limits; open proxy), 5 medium; all fixed (limits in `src/lib/chatLimits.ts`, `Content-Type`/`Origin`/size guards, loopback-only base URL, key shape check, stricter storage validation, contrast `#5b6e74` at 5.35, 4.98 and 4.63 to 1, live region on the list only). Second: 1 high that the fixes introduced (stored chats over 100 messages wiped on reload) plus medium findings (40 long messages above the 200 KB cap, whole body read before the size check, stale docs, `redirect`); fixed with the last-100 cap, `buildHistoryWindow` (150 KB), chunked body read and `redirect: "error"`. No third pass: the lead verified the final tree with commands (lint, build, `tsc`, `test:route` 49 of 49, browser run with 120 messages of about 30000 characters: bodies at most 150000 bytes, no 400 or 413, reload keeps 100 messages)
