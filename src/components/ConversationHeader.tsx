import { ResetIcon } from "@/components/icons";

type ConversationHeaderProps = { onClear: () => void };

const ConversationHeader = ({ onClear }: ConversationHeaderProps) => (
  <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
    <h1 id="chat-title" className="text-lg font-semibold text-slate-900">Groq chat</h1>
    <button
      type="button"
      onClick={onClear}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
    >
      <ResetIcon className="size-4" />
      Borrar conversación
    </button>
  </header>
);

export default ConversationHeader;
