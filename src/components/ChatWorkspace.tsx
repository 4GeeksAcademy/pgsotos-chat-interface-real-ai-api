"use client";

import { useState } from "react";
import Composer from "@/components/Composer";
import ConversationHeader from "@/components/ConversationHeader";
import EmptyState from "@/components/EmptyState";
import MessageList from "@/components/MessageList";
import UsagePanel from "@/components/UsagePanel";
import {
  sampleLast,
  sampleMessages,
  sampleResponses,
  sampleTotals,
} from "@/lib/sampleChat";

const noop = () => {};

const ChatWorkspace = () => {
  const [draft, setDraft] = useState("");
  const messages = sampleMessages;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 lg:h-screen lg:flex-row">
      <section
        aria-labelledby="chat-title"
        className="flex min-h-[70vh] min-w-0 flex-1 flex-col rounded-xl border border-slate-200 bg-white lg:min-h-0"
      >
        <ConversationHeader onClear={noop} />
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <EmptyState onSelectSuggestion={noop} />
          ) : (
            <MessageList messages={messages} thinking={false} error="" />
          )}
        </div>
        <Composer
          value={draft}
          onChange={setDraft}
          onSubmit={noop}
          disabled={false}
        />
      </section>
      <aside
        aria-label="Usage"
        className="rounded-xl border border-slate-200 bg-white lg:w-80 lg:shrink-0 lg:overflow-y-auto"
      >
        <UsagePanel
          totals={sampleTotals}
          last={sampleLast}
          responses={sampleResponses}
        />
      </aside>
    </main>
  );
};

export default ChatWorkspace;
