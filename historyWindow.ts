import { MAX_HISTORY_BYTES, MAX_HISTORY_SENT } from "./chatLimits.ts";
type ChatRequestBody = { role: "user"|"assistant"; content: string }[];

const encoder = new TextEncoder();

function byteLength(history: ChatRequestBody): number {
  return encoder.encode(JSON.stringify(history)).length;
}

function dropLeadingAssistants(history: ChatRequestBody): ChatRequestBody {
  const firstUser = history.findIndex(({ role }) => role === "user");
  return firstUser === -1 ? [] : history.slice(firstUser);
}

/**
 * Picks the part of the conversation to send: the last MAX_HISTORY_SENT
 * messages, starting at a user message, and at most MAX_HISTORY_BYTES of
 * UTF-8 JSON. Oldest messages go first; the newest one is always kept.
 */
export function buildHistoryWindow(
  messages: readonly { role: "user" | "assistant"; content: string }[],
): ChatRequestBody {
  let history = dropLeadingAssistants(
    messages.slice(-MAX_HISTORY_SENT).map(({ role, content }) => ({ role, content })),
  );
  while (history.length > 1 && byteLength(history) > MAX_HISTORY_BYTES) {
    history = dropLeadingAssistants(history.slice(1));
  }
  return history;
}
