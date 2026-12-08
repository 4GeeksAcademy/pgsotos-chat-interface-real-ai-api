import { useEffect, useRef } from "react";
import ErrorBanner from "@/components/ErrorBanner";
import MessageItem from "@/components/MessageItem";
import ThinkingIndicator from "@/components/ThinkingIndicator";
import type { ChatMessage } from "@/types/chat";

type MessageListProps = {
  messages: ChatMessage[];
  thinking: boolean;
  error: string;
};

const MessageList = ({ messages, thinking, error }: MessageListProps) => {
  const endRef = useRef<HTMLDivElement>(null);

  // Keep the newest message, thinking indicator or error in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length, thinking, error]);

  return (
    <div className="mx-auto flex w-full max-w-[850px] flex-col gap-6">
      <ul
        aria-live="polite"
        className="mx-auto flex w-full max-w-[850px] flex-col gap-6"
      >
        {messages.map((message) => (
          <MessageItem key={message.id} message={message} />
        ))}
      </ul>
      {thinking && <ThinkingIndicator />}
      {error && <ErrorBanner message={error} />}
      <div ref={endRef} aria-hidden="true" />
    </div>
  );
};

export default MessageList;
