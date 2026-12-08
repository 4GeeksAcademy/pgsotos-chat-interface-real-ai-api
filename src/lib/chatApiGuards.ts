import { isRecord } from "@/lib/guards";
import type { ChatApiError, ChatApiSuccess } from "@/types/chat-api";

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

export function isChatApiError(value: unknown): value is ChatApiError {
  return (
    isRecord(value) && typeof value.error === "string" && value.error !== ""
  );
}

export function isChatApiSuccess(value: unknown): value is ChatApiSuccess {
  if (!isRecord(value)) return false;
  const { usage } = value;
  return (
    typeof value.content === "string" &&
    value.content.trim() !== "" &&
    isRecord(usage) &&
    isNumber(usage.prompt) &&
    isNumber(usage.completion) &&
    isNumber(usage.total) &&
    typeof value.model === "string" &&
    isNumber(value.latencyMs) &&
    (value.tokensPerSecond === null || isNumber(value.tokensPerSecond))
  );
}
