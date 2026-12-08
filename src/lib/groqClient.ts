import {
  BAD_UPSTREAM_SHAPE,
  CLIENT_CANCELLED,
  UNREACHABLE,
  mapUpstreamStatus,
  type FriendlyError,
} from "@/lib/groqErrors";
import { parseGroqCompletion } from "@/lib/groqResponse";
import type { ChatApiSuccess, ChatRequestBody } from "@/types/chat-api";

const DEFAULT_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_MODEL = "qwen/qwen3.8-27b";
const DEFAULT_TIMEOUT_MS = 30_000;
const MAX_TIMEOUT_MS = 120_000;

export type GroqResult =
  | { ok: true; data: ChatApiSuccess }
  | { ok: false; error: FriendlyError };

function envOrDefault(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

// GROQ_API_BASE_URL exists only so tests can point at a local mock. Anything that is
// not an http(s) loopback URL is ignored, so the Bearer key can never go to another host.
function baseUrl(): string {
  const raw = process.env.GROQ_API_BASE_URL?.trim();
  if (raw) {
    try {
      const url = new URL(raw);
      if ((url.protocol === "http:" || url.protocol === "https:") && LOOPBACK_HOSTS.has(url.hostname)) {
        // Drop any query or hash so the appended path stays intact.
        return url.origin + url.pathname.replace(/\/+$/, "");
      }
    } catch {
      // Not a URL: fall through to the default.
    }
  }
  return DEFAULT_BASE_URL;
}

// GROQ_TIMEOUT_MS exists only so tests can shorten the 30 s timeout (1 to 120000 ms).
function timeoutMs(): number {
  const parsed = Number(process.env.GROQ_TIMEOUT_MS);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= MAX_TIMEOUT_MS ? parsed : DEFAULT_TIMEOUT_MS;
}

/** Calls Groq chat/completions with manual fetch. Reads the environment on every call. */
export async function callGroq(
  messages: ChatRequestBody,
  apiKey: string,
  clientSignal: AbortSignal,
): Promise<GroqResult> {
  const model = envOrDefault(process.env.GROQ_MODEL, DEFAULT_MODEL);
  const signal = AbortSignal.any([clientSignal, AbortSignal.timeout(timeoutMs())]);

  const startedAt = performance.now();
  const failure = (): GroqResult => ({
    ok: false,
    error: clientSignal.aborted ? CLIENT_CANCELLED : UNREACHABLE,
  });

  let response: Response;
  try {
    response = await fetch(`${baseUrl()}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: messages.map(({ role, content }) => ({ role, content })),
        stream: false,
      }),
      cache: "no-store",
      // A redirect would resend the Bearer key to another URL: fail instead.
      redirect: "error",
      signal,
    });
  } catch {
    return failure();
  }

  if (!response.ok) {
    return { ok: false, error: mapUpstreamStatus(response.status) };
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    // Aborted or timed out while reading the body, or the body was not JSON.
    return signal.aborted ? failure() : { ok: false, error: BAD_UPSTREAM_SHAPE };
  }
  const latencyMs = Math.round(performance.now() - startedAt);
  const data = parseGroqCompletion(json, latencyMs);
  return data ? { ok: true, data } : { ok: false, error: BAD_UPSTREAM_SHAPE };
}
