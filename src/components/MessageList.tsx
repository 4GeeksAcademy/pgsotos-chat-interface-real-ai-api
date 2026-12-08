import ErrorBanner from "@/components/ErrorBanner";
import MessageItem from "@/components/MessageItem";
import ThinkingIndicator from "@/components/ThinkingIndicator";
import type { ChatMessage } from "@/types/chat";

type MessageListProps = {
  messages: ChatMessage[];
  thinking: boolean;
  error: string;
};

const MessageList = ({ messages, thinking, error }: MessageListProps) => (
  <div aria-live="polite" className="mx-auto flex w-full max-w-[850px] flex-col gap-6">
    <ul className="mx-auto flex w-full max-w-[850px] flex-col gap-6">
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}
    </ul>
    {thinking && <ThinkingIndicator />}
    {error && <ErrorBanner message={error} />}
  </div>
);

export default MessageList;
