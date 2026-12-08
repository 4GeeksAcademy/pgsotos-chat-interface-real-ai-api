import type { ChatMessage, LastResponseMetrics, UsageTotals } from "@/types/chat";

/** A message as sent over the wire: no client ids. */
export type ChatRequestMessage = Pick<ChatMessage, "role" | "content">;

/** Body of POST /api/chat: the full conversation history. */
export type ChatRequestBody = ChatRequestMessage[];

/** Body of a successful POST /api/chat response. */
export type ChatApiSuccess = {
  content: string;
  /** null when Groq sent a missing or malformed `usage` (tokensPerSecond is then null too). */
  usage: UsageTotals | null;
  model: LastResponseMetrics["model"];
  latencyMs: LastResponseMetrics["responseTimeMs"];
  tokensPerSecond: LastResponseMetrics["tokensPerSecond"];
};

/** What the client reads from a reply: the text, plus metrics when valid. */
export type ChatReply = {
  content: string;
  /** null when the reply carried no usable `usage` (nothing is counted). */
  usage: UsageTotals | null;
  /** null when model or latency were unusable (the panel keeps its last value). */
  last: LastResponseMetrics | null;
};

/** Body of any failed POST /api/chat response. */
export type ChatApiError = { error: string };

export type ChatApiResponse = ChatApiSuccess | ChatApiError;
