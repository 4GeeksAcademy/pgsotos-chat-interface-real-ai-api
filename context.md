# Context: chat interface with a real AI API

Mini-brief for a prototype chat interface that talks to a real language model through the Groq API, built with Next.js 16, React, TypeScript and Tailwind CSS (App Router). A small digital consultancy wants to explore internal AI interfaces. The goal is not only to get answers: it is to make the conversation data **visible and measurable** (token usage, accumulated cost and response metrics).

## User

A client stakeholder (and the tech lead) who wants to try a model and see what happens under the hood: how many tokens each exchange costs, how usage builds up over a session, and how fast the model answers. Visual polish is not graded; accurate, always up-to-date numbers are.

## Flow

1. The user types a message and sends it.
2. The message is appended to the state and the **conversation history** (the whole conversation, trimmed to the last 40 messages and about 150 KB; see Review decisions) is sent to the app's own route `/api/chat` (the model API is stateless, so the client owns the history).
3. The route calls Groq's `chat/completions` endpoint with `fetch` and returns the reply, the `usage` object and metrics.
4. The UI shows the reply, adds the usage to the session totals and shows the extra metrics.
5. Messages and totals are saved to `localStorage`, so a reload restores the session. A button clears both.

## Architecture

- **Client** (`'use client'` components and a `useChat` hook): state with `useState`, async flow with `async/await`, persistence with `useEffect` + `localStorage`.
- **Server route** `src/app/api/chat/route.ts`: the only place that knows the API key. It reads `GROQ_API_KEY` from the server environment, calls Groq with `fetch` (no SDK) and sets `Authorization: Bearer <key>` and `Content-Type: application/json` manually.
- **Types** in `src/types`: `ChatMessage`, `Usage` and the response of the route, shared by client and server.

## Decisions

- **Server proxy instead of a `NEXT_PUBLIC_` key:** any `NEXT_PUBLIC_` variable is inlined into the browser bundle, so the key would be public. The route keeps `GROQ_API_KEY` server-side. It still satisfies the assignment: Groq is called with `fetch` and a manual Bearer header, with no third-party SDK.
- **Model:** `qwen/qwen3.8-27b`. The checklist asks for a Llama model, but the developer's Groq account (checked on 2026-12-08 with `GET /openai/v1/models`, HTTP 200) lists no Llama chat model: the only Llama entries are `llama-prompt-guard-2-22m` and `-86m`, which are safety classifiers and cannot generate text. The brief names `qwen/qwen3.6-27b`, which no longer exists; `qwen/qwen3.8-27b` is the closest id and the same family. The alternative would have been `openai/gpt-oss-20b`. The id lives in `GROQ_MODEL`, with `qwen/qwen3.8-27b` as the default when the variable is empty, so it can change without touching code. Qwen is a reasoning model: the UI shows only the final `content` of the reply.
- **Secrets:** `.env.local` holds the real values and is ignored by git. `.env.example` lists the names with empty values. The key is never printed, logged or sent to the client.
- **Errors:** the route turns 401, 429, 5xx and network failures into short readable messages. It never forwards the raw upstream body or the key.
- **Persistence:** messages and session token totals are saved together, so the numbers stay consistent after a reload. Loading happens in `useEffect` on mount; the save effect must not run before the load, or it would overwrite the saved history with an empty list.
- **Language:** the UI and docs are in English. The clear button keeps the label the assignment gives ("Borrar conversación").
- **Layout:** the first version is generated with v0 and then adapted; unused dependencies it brings are removed.

## Metrics definition

- **Session totals:** sum of `usage.prompt_tokens`, `usage.completion_tokens` and `usage.total_tokens` over all replies of the session.
- **Extra metrics (last reply):** model name, response time (measured by the route around the upstream call) and tokens per second (`completion_tokens` divided by the completion time Groq reports, falling back to the measured time).

## Risks to keep in mind

- The full history is resent every turn, so prompt tokens grow with the conversation and a long chat can reach the model's context limit or the free plan's rate limits (429).
- Free-plan rate limits and model availability can change; the model id is configurable for that reason.

## Out of scope

Streaming responses, user accounts, server-side conversation storage, and a polished visual design.

## v0 prompt and output

The developer generated the initial layout at v0.dev with this prompt (suggested by the lead; the exact text typed in v0 was not re-checked):

> A chat interface in React/Next.js with Tailwind: a scrollable message history where user and AI messages look different, a text field with a send button at the bottom, a 'thinking…' indicator, a clear conversation button, and a sidebar with token usage stats (prompt, completion and total tokens) plus model name, response time and tokens per second.

The generated code is kept verbatim in `docs/v0-output.md` (not compiled). v0 exported `app/page.tsx` and `components/chat-workspace.tsx`; the shadcn-style `components/ui/*` files and the stylesheet with its custom classes were not exported.

## What changed from the v0 output

- **Kept:** the overall structure (conversation column plus a usage sidebar), the usage panel fields (total, prompt, completion, model, response time, tokens per second, number of responses), the "thinking…" status, an error alert, suggestion buttons on the empty state, Enter to send and Shift+Enter for a new line, `aria-live` on the message list, aborting the pending request on clear, and `maxLength` on the input.
- **Replaced:** the `components/ui/*` imports, `lucide-react` and the custom CSS classes became plain Tailwind and a few inline SVG icons, so no dependency is added.
- **Split:** one 100-line file became small components (one per file) plus a `useChat` hook, as the assignment asks.
- **Fixed:** the model name was hard-coded as "GPT-5.4 mini"; it now comes from the API response. The usage panel is split into session totals and last-reply metrics. A reply without `usage` no longer throws. The clear button uses the label the assignment gives ("Borrar conversación").
- **Removed:** invented branding and status text ("thread.", "AI WORKSPACE", "LIVE SESSION", "Your session is ready"). The progress bar with an inline `style` became a `<progress>` element.
- **API contract:** v0 guessed `{ text, usage: { prompt, completion, total, responseTime, tokensPerSecond } }`. The real contract is defined in stage 3 and the client follows it.

### Visual styles
The v0 ZIP (`app/globals.css`, `app/layout.tsx`) was used only as a visual reference. Its palette (teal primary `#285f68`), Geist fonts and layout proportions were rebuilt with Tailwind utilities. Not ported: `components/ui/*` (shadcn), `lucide-react`, `@vercel/analytics`, the `ai` SDK route that calls `openai/gpt-5.4-mini` (the real route is built in stage 3 with manual `fetch`), and invented status copy.

## Review decisions (stage 7)

- **Long conversations:** the model API is stateless, so the client resends history on every call. To avoid hitting the route limits, it sends the last 40 messages (`MAX_HISTORY_SENT`) and at most 150 KB of UTF-8 JSON (`MAX_HISTORY_BYTES`), always starting at a user message and always including the newest one (`src/lib/historyWindow.ts`). The screen and `localStorage` keep the last 100 messages (`MAX_MESSAGES`): older ones disappear as new ones arrive, so what is saved always loads. The route accepts up to 100 messages, 4000 characters per user message, 32000 per assistant message and a 200 KB body (`src/lib/chatLimits.ts`). The first limits (40 messages, 4000 characters for all messages) could lock a chat after one long reply; the code review found it, and the second review found that the stored history could exceed what the loader accepts and that 40 long messages could exceed the body cap.
- **Route protection:** `Content-Type` must be JSON (415), a present `Origin` must match `Host` (403), the body is read in chunks and cut at 200 KB (413), and the Groq `fetch` uses `redirect: "error"` so the key never follows a redirect. There is no authentication and no rate limit: acceptable for a course prototype, required before a public deployment.
- **Base URL override:** `GROQ_API_BASE_URL` (used by tests) is honored only for localhost, so the Bearer key cannot be redirected to another host.
- **No `max_tokens`:** Qwen counts its reasoning inside that limit, so a low value could return empty answers.
- **Missing `usage`:** the route returns the reply with `usage: null`; the client shows it and does not count it, so "Responses" can be lower than the replies on screen.
- **Known gaps:** two open tabs do not sync (last write wins); after an error the draft is cleared and resending the same text duplicates the user message; there are no unit tests for the `useChat` hook, only the route test and manual browser runs.

