import { ResetIcon } from "@/components/icons";

type ConversationHeaderProps = { onClear: () => void };

const ConversationHeader = ({ onClear }: ConversationHeaderProps) => (
  <header className="flex items-start justify-between gap-5 border-b border-border px-12 pt-[38px] pb-[30px] max-[1100px]:px-7 max-[760px]:px-5 max-[760px]:py-[25px]">
    <div>
      <p className="mb-3.5 font-mono text-[10px] font-semibold tracking-widest text-muted-foreground">
        WORKSPACE <span className="px-1.5 text-border">/</span> CONVERSATION
      </p>
      <h1
        id="chat-title"
        className="text-[26px] leading-tight font-semibold tracking-tight max-[760px]:text-[22px]"
      >
        Groq chat
      </h1>
    </div>
    <button
      type="button"
      onClick={onClear}
      className="inline-flex items-center gap-2 rounded-[7px] border border-border bg-card px-3 py-2.5 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-[760px]:px-2.5"
    >
      <ResetIcon className="size-[15px] max-[760px]:size-[17px]" />
      <span className="max-[760px]:sr-only">Borrar conversación</span>
    </button>
  </header>
);

export default ConversationHeader;
