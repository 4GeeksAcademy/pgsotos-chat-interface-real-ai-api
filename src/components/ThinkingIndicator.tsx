import { SparklesIcon } from "@/components/icons";

const ThinkingIndicator = () => (
  <div
    role="status"
    className="flex items-center gap-2.5 text-[13px] text-muted-foreground"
  >
    <span className="flex size-[34px] items-center justify-center rounded-full bg-accent text-primary">
      <SparklesIcon className="size-[15px] animate-pulse motion-reduce:animate-none" />
    </span>
    Thinking…
  </div>
);

export default ThinkingIndicator;
