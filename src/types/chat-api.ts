import type { ChatMessage, LastResponseMetrics, UsageTotals } from "@/types/chat";

/** A message as sent over the wire: no client ids. */
export type ChatRequestMessage = Pick<ChatMessage, "role" | "content">;

/** Body of POST /api/chat: the full conversation history. */
export type ChatRequestBody = ChatRequestMessage[];

/** Body of a successful POST /api/chat response. */
export type ChatApiSuccess = {
  content: string;
  usage: UsageTotals;
  model: LastResponseMetrics["model"];
  latencyMs: LastResponseMetrics["responseTimeMs"];
  tokensPerSecond: LastResponseMetrics["tokensPerSecond"];
};

/** Body of any failed POST /api/chat response. */
export type ChatApiError = { error: string };

export type ChatApiResponse = ChatApiSuccess | ChatApiError;
