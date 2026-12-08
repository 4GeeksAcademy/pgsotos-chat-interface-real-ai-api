// Static sample data for stage 2 (presentational UI). Deleted in stage 4.
import type {
  ChatMessage,
  LastResponseMetrics,
  UsageTotals,
} from "@/types/chat";

export const sampleMessages: ChatMessage[] = [
  { id: "sample-1", role: "user", content: "What is a token?" },
  {
    id: "sample-2",
    role: "assistant",
    content:
      "A token is a small chunk of text, often a word fragment, that a language model reads and writes.",
  },
  {
    id: "sample-3",
    role: "user",
    content: "How do tokens relate to cost?\nGive me a short answer.",
  },
  {
    id: "sample-4",
    role: "assistant",
    content:
      "Providers usually bill per token, counting both the prompt you send and the completion you receive.",
  },
];

export const sampleTotals: UsageTotals = {
  prompt: 412,
  completion: 188,
  total: 600,
};

export const sampleLast: LastResponseMetrics = {
  model: "qwen/qwen3.8-27b",
  responseTimeMs: 1840,
  tokensPerSecond: 102.2,
};

export const sampleResponses = 2;
