import { SparklesIcon } from "@/components/icons";

type EmptyStateProps = { onSelectSuggestion: (text: string) => void };

const suggestions = [
  { title: "Brainstorm an idea", text: "Help me think through a new idea" },
  { title: "Explain a concept", text: "Explain a complex concept simply" },
  {
    title: "Get something done",
    text: "Help me make a plan for my next project",
  },
] as const;

const EmptyState = ({ onSelectSuggestion }: EmptyStateProps) => (
  <div className="flex flex-col items-center gap-3 py-8 text-center">
    <SparklesIcon className="size-8 text-indigo-700" />
    <h2 className="text-xl font-semibold text-slate-900">
      What&apos;s on your mind?
    </h2>
    <p className="max-w-sm text-sm text-slate-600">
      Ask a question, explore an idea, or just start a conversation.
    </p>
    <div className="mt-2 flex w-full max-w-sm flex-col gap-2">
      {suggestions.map(({ title, text }) => (
        <button
          key={title}
          type="button"
          onClick={() => onSelectSuggestion(text)}
          className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2 text-left text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
        >
          {title}
        </button>
      ))}
    </div>
  </div>
);

export default EmptyState;
