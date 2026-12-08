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
  <div aria-live="polite" className="flex flex-col gap-4">
    <ul className="flex flex-col gap-4">
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}
    </ul>
    {thinking && <ThinkingIndicator />}
    {error && <ErrorBanner message={error} />}
  </div>
);

export default MessageList;
