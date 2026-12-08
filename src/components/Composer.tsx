import type { ChangeEvent, FormEvent, KeyboardEvent } from "react";
import { SendIcon } from "@/components/icons";
import { MAX_USER_CONTENT } from "@/lib/chatLimits";

type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
};

const Composer = ({ value, onChange, onSubmit, disabled }: ComposerProps) => {
  const canSend = value.trim().length > 0 && !disabled;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) onSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (canSend) onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="px-12 pb-[26px] max-[1100px]:px-7 max-[760px]:px-5 max-[760px]:pb-5"
    >
      <label htmlFor="message" className="sr-only">
        Message
      </label>
      <div className="flex min-h-[116px] flex-col rounded-xl border border-border bg-card shadow-[0_5px_20px_rgba(28,48,58,0.04)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
        <textarea
          id="message"
          rows={2}
          maxLength={MAX_USER_CONTENT}
          value={value}
          placeholder="Ask anything..."
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
            onChange(event.target.value)
          }
          onKeyDown={handleKeyDown}
          className="min-h-16 w-full flex-1 resize-none rounded-xl bg-transparent px-[18px] pt-[17px] pb-1 text-sm placeholder:text-muted-foreground focus:outline-none"
        />
        <div className="flex justify-end px-2.5 pb-2.5">
          <button
            type="submit"
            aria-label="Send message"
            disabled={!canSend}
            className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-45"
          >
            <SendIcon className="size-[18px]" />
          </button>
        </div>
      </div>
      <p className="mt-[13px] text-[10px] text-muted-foreground">
        AI can make mistakes. Consider checking important information.
      </p>
    </form>
  );
};

export default Composer;
