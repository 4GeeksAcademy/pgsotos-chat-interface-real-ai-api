import { isRecord } from "@/lib/guards";
import type { ChatApiError, ChatReply } from "@/types/chat-api";
import type { LastResponseMetrics, UsageTotals } from "@/types/chat";

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

export function isChatApiError(value: unknown): value is ChatApiError {
  return (
    isRecord(value) && typeof value.error === "string" && value.error !== ""
  );
}

function readUsage(value: unknown): UsageTotals | null {
  if (!isRecord(value)) return null;
  const { prompt, completion, total } = value;
  if (!isCount(prompt) || !isCount(completion) || !isCount(total)) return null;
  return { prompt, completion, total };
}

function readLast(value: Record<string, unknown>): LastResponseMetrics | null {
  const { model, latencyMs, tokensPerSecond } = value;
  if (typeof model !== "string" || model === "" || !isCount(latencyMs)) {
    return null;
  }
  return {
    model,
    responseTimeMs: latencyMs,
    tokensPerSecond: isCount(tokensPerSecond) ? tokensPerSecond : null,
  };
}

/**
 * Strict on `content`, tolerant on metrics: a reply with valid text but a
 * missing or malformed `usage` is still shown, yet counts for nothing (usage
 * null). Unusable model or latency leave `last` null; an invalid
 * `tokensPerSecond` becomes null ("—"). Never throws, never yields NaN.
 */
export function readChatReply(value: unknown): ChatReply | null {
  if (!isRecord(value)) return null;
  const { content } = value;
  if (typeof content !== "string" || content.trim() === "") return null;
  return { content, usage: readUsage(value.usage), last: readLast(value) };
}
