import type { ChangeEvent, FormEvent, KeyboardEvent } from "react";
import { SendIcon } from "@/components/icons";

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
    <form onSubmit={handleSubmit} className="border-t border-slate-200 p-4">
      <label htmlFor="message" className="sr-only">
        Message
      </label>
      <div className="flex items-end gap-2">
        <textarea
          id="message"
          rows={2}
          maxLength={4000}
          value={value}
          placeholder="Ask anything..."
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
            onChange(event.target.value)
          }
          onKeyDown={handleKeyDown}
          className="min-h-11 w-full resize-none rounded-lg border border-slate-400 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!canSend}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-indigo-700 text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-700"
        >
          <SendIcon className="size-5" />
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-600">
        AI can make mistakes. Consider checking important information.
      </p>
    </form>
  );
};

export default Composer;
