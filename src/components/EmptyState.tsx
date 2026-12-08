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
  <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
    <span className="mb-[27px] grid size-[62px] place-items-center rounded-[20px] bg-accent text-primary">
      <SparklesIcon className="size-[25px]" />
    </span>
    <h2 className="text-[29px] font-semibold tracking-tight max-[760px]:text-[25px]">
      What&apos;s on your mind?
    </h2>
    <p className="mt-2.5 max-w-[350px] text-sm leading-relaxed text-muted-foreground">
      Ask a question, explore an idea, or just start a conversation.
    </p>
    <div className="mt-[30px] flex gap-2.5 max-[1100px]:w-[min(100%,300px)] max-[1100px]:flex-col">
      {suggestions.map(({ title, text }) => (
        <button
          key={title}
          type="button"
          onClick={() => onSelectSuggestion(text)}
          className="min-h-11 rounded-lg border border-border bg-card p-[13px] text-left text-xs font-medium hover:border-accent hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {title}
        </button>
      ))}
    </div>
  </div>
);

export default EmptyState;
