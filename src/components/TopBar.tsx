import { SparklesIcon } from "@/components/icons";

const TopBar = () => (
  <header className="flex h-[70px] flex-none items-center border-b border-border bg-card px-10 max-[760px]:h-[60px] max-[760px]:px-5">
    <div className="flex items-center gap-2.5 text-[22px] font-bold tracking-tight">
      <span className="flex size-[34px] items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
        <SparklesIcon className="size-5" />
      </span>
      <span>Groq</span>
    </div>
  </header>
);

export default TopBar;
