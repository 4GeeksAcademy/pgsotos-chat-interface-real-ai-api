"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isChatApiError, readChatReply } from "@/lib/chatApiGuards";
import { MAX_MESSAGES } from "@/lib/chatLimits";
import { clearChat, loadChat, saveChat } from "@/lib/chatStorage";
import { buildHistoryWindow } from "@/lib/historyWindow";
import type { ChatReply, ChatRequestBody } from "@/types/chat-api";
import type {
  ChatMessage,
  ChatRole,
  LastResponseMetrics,
  UsageTotals,
} from "@/types/chat";

const NETWORK_ERROR =
  "Could not reach the server. Check your connection and try again.";
const BAD_REPLY_ERROR =
  "The server sent a reply the app could not read. Please try again.";

export type UseChat = {
  messages: ChatMessage[];
  thinking: boolean;
  error: string;
  totals: UsageTotals;
  last: LastResponseMetrics | null;
  responses: number;
  /** False until the saved conversation has been read after mount. */
  loaded: boolean;
  send: (text: string) => Promise<void>;
  clear: () => void;
};

type Reply = ({ error?: never } & ChatReply) | { error: string; content?: never };

const ZERO_TOTALS: UsageTotals = { prompt: 0, completion: 0, total: 0 };

async function requestReply(
  history: ChatRequestBody,
  signal: AbortSignal,
): Promise<Reply> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(history),
    signal,
  });
  const data: unknown = await response.json().catch(() => null);
  const parsed = response.ok ? readChatReply(data) : null;
  if (parsed !== null) return parsed;
  if (isChatApiError(data)) return { error: data.error };
  return {
    error: response.ok
      ? BAD_REPLY_ERROR
      : `The request failed (status ${response.status}). Please try again.`,
  };
}

export function useChat(): UseChat {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState("");
  const [totals, setTotals] = useState<UsageTotals>(ZERO_TOTALS);
  const [last, setLast] = useState<LastResponseMetrics | null>(null);
  const [responses, setResponses] = useState(0);
  const [loaded, setLoaded] = useState(false);
  // Refs mirror state so handlers always read the latest value synchronously.
  const messagesRef = useRef<ChatMessage[]>([]);
  const controllerRef = useRef<AbortController | null>(null);
  const counterRef = useRef(0);

  const append = useCallback((role: ChatRole, content: string) => {
    counterRef.current += 1;
    const message = { id: `msg-${counterRef.current}`, role, content };
    // Keep only the newest MAX_MESSAGES: what is saved must stay loadable.
    messagesRef.current = [...messagesRef.current, message].slice(-MAX_MESSAGES);
    setMessages(messagesRef.current);
  }, []);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (trimmed === "" || controllerRef.current !== null) return;
      const controller = new AbortController();
      controllerRef.current = controller;
      setError("");
      setThinking(true);
      append("user", trimmed);
      // The request carries a window of the conversation (count and byte limits).
      const history = buildHistoryWindow(messagesRef.current);
      let reply: Reply;
      try {
        reply = await requestReply(history, controller.signal);
      } catch {
        reply = { error: NETWORK_ERROR };
      }
      // clear() or unmount replaced the controller: drop this late result.
      if (controllerRef.current !== controller) return;
      controllerRef.current = null;
      setThinking(false);
      if (reply.content === undefined) {
        setError(reply.error);
        return;
      }
      append("assistant", reply.content);
      const { usage, last: metrics } = reply;
      // No usable usage: show the message but leave every metric untouched.
      if (usage === null) return;
      if (metrics !== null) setLast(metrics);
      setTotals((prev) => ({
        prompt: prev.prompt + usage.prompt,
        completion: prev.completion + usage.completion,
        total: prev.total + usage.total,
      }));
      setResponses((count) => count + 1);
    },
    [append],
  );

  // Load once on mount. The first render stays empty (matches the server);
  // the saved state is applied here, together with `loaded`, in one batch.
  useEffect(() => {
    const saved = loadChat();
    if (saved !== null) {
      messagesRef.current = saved.messages;
      // New ids continue after the highest loaded "msg-N" so they never collide.
      counterRef.current = saved.messages.reduce((max, { id }) => {
        const n = /^msg-(\d+)$/.exec(id);
        return n === null ? max : Math.max(max, Number(n[1]));
      }, 0);
      /* eslint-disable react-hooks/set-state-in-effect --
         Reading localStorage during render would break hydration, so the
         saved state can only enter after mount. */
      setMessages(saved.messages);
      setTotals(saved.totals);
      setLast(saved.last);
      setResponses(saved.responses);
    }
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Save after every change, but never before the load has finished.
  useEffect(() => {
    if (!loaded) return;
    saveChat({ messages, totals, last, responses });
  }, [loaded, messages, totals, last, responses]);

  const clear = useCallback(() => {
    clearChat();
    controllerRef.current?.abort();
    controllerRef.current = null;
    messagesRef.current = [];
    setMessages([]);
    setError("");
    setThinking(false);
    setTotals(ZERO_TOTALS);
    setLast(null);
    setResponses(0);
  }, []);

  useEffect(
    () => () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    },
    [],
  );

  return {
    messages,
    thinking,
    error,
    totals,
    last,
    responses,
    loaded,
    send,
    clear,
  };
}
