import {
  MAX_ASSISTANT_CONTENT,
  MAX_MESSAGES,
  MAX_USER_CONTENT,
} from "@/lib/chatLimits";
import { isCount, isRecord } from "@/lib/guards";
import type {
  ChatMessage,
  LastResponseMetrics,
  UsageTotals,
} from "@/types/chat";

export const STORAGE_KEY = "groq-chat:v1";

export type StoredChat = {
  messages: ChatMessage[];
  totals: UsageTotals;
  last: LastResponseMetrics | null;
  responses: number;
};

function readMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value) || value.length > MAX_MESSAGES) return null;
  const messages: ChatMessage[] = [];
  const ids = new Set<string>();
  for (const item of value) {
    if (!isRecord(item)) return null;
    const { id, role, content } = item;
    if (typeof id !== "string" || id === "" || ids.has(id)) return null;
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string" || content.trim() === "") return null;
    const max = role === "user" ? MAX_USER_CONTENT : MAX_ASSISTANT_CONTENT;
    if (content.length > max) return null;
    ids.add(id);
    messages.push({ id, role, content });
  }
  return messages;
}

function readTotals(value: unknown): UsageTotals | null {
  if (!isRecord(value)) return null;
  const { prompt, completion, total } = value;
  if (!isCount(prompt) || !isCount(completion) || !isCount(total)) return null;
  return { prompt, completion, total };
}

function readLast(value: unknown): LastResponseMetrics | null | undefined {
  if (value === null) return null;
  if (!isRecord(value)) return undefined;
  const { model, responseTimeMs, tokensPerSecond } = value;
  if (typeof model !== "string" || model === "" || !isCount(responseTimeMs)) return undefined;
  if (tokensPerSecond !== null && !isCount(tokensPerSecond)) return undefined;
  return { model, responseTimeMs, tokensPerSecond };
}

function readStored(value: unknown): StoredChat | null {
  if (!isRecord(value)) return null;
  const messages = readMessages(value.messages);
  const totals = readTotals(value.totals);
  const last = readLast(value.last);
  const { responses } = value;
  if (messages === null || totals === null || last === undefined) return null;
  if (!isCount(responses)) return null;
  return { messages, totals, last, responses };
}

/** Removes the entry. Never throws (storage may be disabled). */
export function clearChat(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable: nothing to clear.
  }
}

/** Returns the saved conversation, or null (corrupt entries are removed). */
export function loadChat(): StoredChat | null {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (raw === null) return null;
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Invalid JSON falls through to the removal below.
  }
  const stored = readStored(parsed);
  if (stored === null) clearChat();
  return stored;
}

/** Saves the conversation; an empty one is stored as nothing (key removed). */
export function saveChat(state: StoredChat): void {
  if (state.messages.length === 0) {
    clearChat();
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded or storage disabled: keep chatting without persistence.
  }
}
