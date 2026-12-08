# Groq chat

A chat interface that talks to a real language model through the [Groq API](https://console.groq.com/docs), built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. It makes the conversation measurable: token usage accumulates per session and the last reply shows its model, response time and tokens per second.

Course project "Habla con la Máquina" (4Geeks Academy). The reasoning behind each decision is in [`context.md`](./context.md); the stage board is [`plans/chat-groq.md`](./plans/chat-groq.md).

## Quick start

Requirements: Node.js 20.9 or newer (Next 16 requirement) and a Groq API key (create one at <https://console.groq.com/keys>).

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open <http://localhost:3000>. Use `localhost`, not `127.0.0.1`: Next dev blocks its resources on the IP address and the page never hydrates.

## Environment variables

Set them in `.env.local` (ignored by git). `.env.example` lists the names with empty values.

| Variable | Required | Purpose |
|---|---|---|
| `GROQ_API_KEY` | yes | Groq API key. Read only on the server. |
| `GROQ_MODEL` | no | Model id. Defaults to `qwen/qwen3.8-27b`. |
| `GROQ_API_BASE_URL` | no | Test-only override of the Groq URL. Leave empty. |

Never prefix the key with `NEXT_PUBLIC_`: Next inlines those variables into the browser bundle and the key would become public.

## How it works

```
Browser (useChat hook)  --POST [{role, content}, ...]-->  /api/chat  --fetch + Bearer-->  Groq
        ^                                                    |
        +---- { content, usage, model, latencyMs, tokensPerSecond } ----+
```

- **Client:** `src/hooks/useChat.ts` owns all the logic (`useState`, `async/await`, `useEffect`). Components in `src/components/` only render. The conversation history is sent on every call (the last 40 messages, at most about 150 KB) because the model API is stateless.
- **Server route:** `src/app/api/chat/route.ts` is the only place that knows the key. It validates the body, calls Groq with a manual `fetch` (`Authorization: Bearer` and `Content-Type: application/json`, no SDK) and maps failures to short messages. The key and the raw upstream body never reach the client.
- **Metrics:** session totals are the sum of `usage.prompt_tokens`, `completion_tokens` and `total_tokens` of every reply. The last reply adds the model, the response time and tokens per second. A reply without a usable `usage` is still shown but counts for nothing.
- **Persistence:** messages and totals are saved to `localStorage` after every change and restored on mount. "Borrar conversación" clears the state and the stored entry. Corrupt stored data is ignored.
- **Types:** `src/types/` is shared by the client and the route.

### Errors

| Situation | Status from the route | Message shown |
|---|---|---|
| Invalid request | 400 | what is wrong with the request |
| Origin differs from Host | 403 | request not allowed from this origin |
| Body larger than 200 KB | 413 | request too large |
| Content type is not JSON | 415 | the request must be JSON |
| Server without key | 500 | the server is not configured |
| Groq rejects the key | 502 | the provider rejected the server's key |
| Rate limit | 429 | try again shortly |
| Groq 5xx | 502 | provider unavailable |
| Other Groq 4xx or an unexpected reply | 502 | provider rejected the request or returned an unexpected response |
| Timeout (30 s) or network | 504 | could not reach the provider |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type check (run it after a build) |
| `npm run test:route` | 49 checks of `/api/chat` against a local mock of Groq. Needs `npm run build` first. Makes no real API call. |

## Security notes

- The key lives in `.env.local` on the server. Check it with `grep -r "GROQ_API_KEY" .next/static`: it must return nothing.
- **The route has no authentication and no rate limit.** Anyone who can reach the deployed URL directly (for example with `curl`) can spend your Groq quota. Before exposing this publicly, add auth or a per-client limit. What it does check: `Content-Type` must be JSON (415), a present `Origin` must match `Host` (403, so other websites cannot call it from a visitor's browser), the body is capped at 200 KB (413) and each request at 100 messages (user messages up to 4000 characters, assistant messages up to 32000).
- `GROQ_API_BASE_URL` is honored only for localhost addresses, so the key cannot be sent to another host through a misconfigured variable.
- The free Groq plan has strict rate limits, so a long conversation can return a 429. Prompt tokens grow every turn because the history is resent.

## Model

The assignment mentions a Llama model, but the Groq account used for this project lists no Llama chat model (only the Prompt Guard classifiers). It uses `qwen/qwen3.8-27b`, a reasoning model: the UI shows only the final answer. Change it with `GROQ_MODEL`. Details in [`context.md`](./context.md).

## Layout origin

The first layout was generated with v0 and adapted: shadcn components, `lucide-react` and the AI SDK were replaced by plain Tailwind and inline SVG. The original output is kept in [`docs/v0-output.md`](./docs/v0-output.md).

## Known limits

- The client sends only the last 40 messages (and at most about 150 KB) on each call, so the model forgets older turns in long chats. The screen and the saved copy keep the last 100 messages; older ones disappear as new ones arrive.
- A reply without a usable `usage` is shown but not counted, so "Responses" can be lower than the number of replies on screen.
- After an error the draft is cleared; sending the same text again adds a second user message.
- Two open tabs do not sync with each other; the last one to write wins.
- A request in flight when the page reloads is lost.
- The conversation area is blank for a moment before the saved chat loads, to avoid a hydration mismatch.
