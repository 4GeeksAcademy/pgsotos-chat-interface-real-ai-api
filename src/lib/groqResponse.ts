import { isRecord } from "@/lib/guards";
import type { UsageTotals } from "@/types/chat";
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
 * Reads the usage block. Returns null unless it is an object whose
 * prompt_tokens, completion_tokens and total_tokens are all finite numbers
 * >= 0 (partial data is never used to guess). completion_time is passed through.
 */
function parseUsage(
  usage: unknown,
): { totals: UsageTotals; completionTime: unknown } | null {
  if (!isRecord(usage)) return null;
  const { prompt_tokens, completion_tokens, total_tokens, completion_time } = usage;
  if (!isCount(prompt_tokens) || !isCount(completion_tokens) || !isCount(total_tokens)) {
    return null;
  }
  return {
    totals: { prompt: prompt_tokens, completion: completion_tokens, total: total_tokens },
    completionTime: completion_time,
  };
}

/**
 * Extracts the reply, usage and metrics from a Groq chat completion.
 * Only choices[0].message.content is used; any reasoning field is ignored.
 * Returns null when the content or model is missing or malformed.
 * A missing or malformed `usage` is tolerated: usage and tokensPerSecond are null.
 */
export function parseGroqCompletion(
  body: unknown,
  latencyMs: number,
): ChatApiSuccess | null {
  if (!isRecord(body) || !Array.isArray(body.choices)) return null;
  const first: unknown = body.choices[0];
  if (!isRecord(first) || !isRecord(first.message)) return null;
  const content = first.message.content;
  if (typeof content !== "string" || content.trim().length === 0) return null;
  if (typeof body.model !== "string" || body.model.length === 0) return null;

  const usage = parseUsage(body.usage);
  return {
    content,
    usage: usage ? usage.totals : null,
    model: body.model,
    latencyMs,
    tokensPerSecond: usage
      ? computeTokensPerSecond(usage.totals.completion, usage.completionTime, latencyMs)
      : null,
  };
}
