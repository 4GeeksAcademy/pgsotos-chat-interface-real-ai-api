import { SparklesIcon } from "@/components/icons";
import type { ChatMessage } from "@/types/chat";

type MessageItemProps = { message: ChatMessage };

const MessageItem = ({ message }: MessageItemProps) => {
  const isUser = message.role === "user";
  return (
    <li className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <span
        aria-hidden="true"
        className={`flex size-[34px] flex-none items-center justify-center rounded-full text-xs font-bold text-primary ${
          isUser ? "bg-secondary" : "bg-accent"
        }`}
      >
        {isUser ? "Y" : <SparklesIcon className="size-[15px]" />}
      </span>
      <div
        className={`flex min-w-0 max-w-[90%] flex-col gap-1.5 ${isUser ? "items-end" : "items-start"}`}
      >
        <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
          {isUser ? "You" : "Assistant"}
        </span>
        <p
          className={`rounded-xl px-4 py-[13px] text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap ${
            isUser
              ? "bg-secondary text-foreground"
              : "bg-accent text-foreground"
          }`}
        >
          {message.content}
        </p>
      </div>
    </li>
  );
};

export default MessageItem;
