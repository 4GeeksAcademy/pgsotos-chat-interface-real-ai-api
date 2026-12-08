export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export type UsageTotals = {
  prompt: number;
  completion: number;
  total: number;
};

export type LastResponseMetrics = {
  model: string;
  responseTimeMs: number;
  tokensPerSecond: number | null;
};
