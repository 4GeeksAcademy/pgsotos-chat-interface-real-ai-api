import { SparklesIcon } from "@/components/icons";

const ThinkingIndicator = () => (
  <div
    role="status"
    className="flex items-center gap-2 text-sm text-slate-600"
  >
    <SparklesIcon className="size-4 animate-pulse text-indigo-700 motion-reduce:animate-none" />
    Thinking…
  </div>
);

export default ThinkingIndicator;
