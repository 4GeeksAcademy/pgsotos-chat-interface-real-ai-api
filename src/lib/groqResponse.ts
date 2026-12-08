import { isRecord } from "@/lib/guards";
import type { ChatApiSuccess } from "@/types/chat-api";

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function computeTokensPerSecond(
  completionTokens: number,
  completionTimeSeconds: unknown,
  measuredMs: number,
): number | null {
  if (completionTokens === 0) return null;
  if (typeof completionTimeSeconds === "number" && completionTimeSeconds > 0) {
    return completionTokens / completionTimeSeconds;
  }
  const seconds = measuredMs / 1000;
  return seconds > 0 ? completionTokens / seconds : null;
}

/**
 * Extracts the reply, usage and metrics from a Groq chat completion.
 * Only choices[0].message.content is used; any reasoning field is ignored.
 * Returns null when the shape is unexpected.
 */
export function parseGroqCompletion(
  body: unknown,
  latencyMs: number,
): ChatApiSuccess | null {
  if (!isRecord(body) || !Array.isArray(body.choices) || !isRecord(body.usage)) {
    return null;
  }
  const first: unknown = body.choices[0];
  if (!isRecord(first) || !isRecord(first.message)) return null;
  const content = first.message.content;
  if (typeof content !== "string" || content.trim().length === 0) return null;

  const { prompt_tokens, completion_tokens, total_tokens, completion_time } = body.usage;
  if (!isCount(prompt_tokens) || !isCount(completion_tokens) || !isCount(total_tokens)) {
    return null;
  }
  if (typeof body.model !== "string" || body.model.length === 0) return null;

  return {
    content,
    usage: { prompt: prompt_tokens, completion: completion_tokens, total: total_tokens },
    model: body.model,
    latencyMs,
    tokensPerSecond: computeTokensPerSecond(completion_tokens, completion_time, latencyMs),
  };
}
