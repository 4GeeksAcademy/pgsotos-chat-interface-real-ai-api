import type { ChatMessage } from "@/types/chat";

type MessageItemProps = { message: ChatMessage };

const MessageItem = ({ message }: MessageItemProps) => {
  const isUser = message.role === "user";
  return (
    <li className={`flex flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}>
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
        {isUser ? "You" : "Assistant"}
      </span>
      <p
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 text-sm leading-relaxed ${
          isUser
            ? "rounded-br-sm bg-indigo-700 text-white"
            : "rounded-bl-sm border border-slate-200 bg-slate-100 text-slate-900"
        }`}
      >
        {message.content}
      </p>
    </li>
  );
};

export default MessageItem;
