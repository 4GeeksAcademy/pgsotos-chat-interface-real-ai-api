"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isChatApiError, isChatApiSuccess } from "@/lib/chatApiGuards";
import type { ChatRequestBody } from "@/types/chat-api";
import type { ChatMessage, ChatRole } from "@/types/chat";

const NETWORK_ERROR =
  "Could not reach the server. Check your connection and try again.";
const BAD_REPLY_ERROR =
  "The server sent a reply the app could not read. Please try again.";

export type UseChat = {
  messages: ChatMessage[];
  thinking: boolean;
  error: string;
  send: (text: string) => Promise<void>;
  clear: () => void;
};

type Reply = { content: string; error?: never } | { error: string; content?: never };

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
  if (response.ok && isChatApiSuccess(data)) return { content: data.content };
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
  // Refs mirror state so handlers always read the latest value synchronously.
  const messagesRef = useRef<ChatMessage[]>([]);
  const controllerRef = useRef<AbortController | null>(null);
  const counterRef = useRef(0);

  const append = useCallback((role: ChatRole, content: string) => {
    counterRef.current += 1;
    const message = { id: `msg-${counterRef.current}`, role, content };
    messagesRef.current = [...messagesRef.current, message];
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
      const history = messagesRef.current.map(({ role, content }) => ({
        role,
        content,
      }));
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
      if (reply.content !== undefined) append("assistant", reply.content);
      else setError(reply.error);
    },
    [append],
  );

  const clear = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    messagesRef.current = [];
    setMessages([]);
    setError("");
    setThinking(false);
  }, []);

  useEffect(
    () => () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    },
    [],
  );

  return { messages, thinking, error, send, clear };
}
