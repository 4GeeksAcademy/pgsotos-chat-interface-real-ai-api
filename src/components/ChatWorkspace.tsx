"use client";

import { useState } from "react";
import Composer from "@/components/Composer";
import ConversationHeader from "@/components/ConversationHeader";
import EmptyState from "@/components/EmptyState";
import MessageList from "@/components/MessageList";
import TopBar from "@/components/TopBar";
import UsagePanel from "@/components/UsagePanel";
import { useChat } from "@/hooks/useChat";

const ChatWorkspace = () => {
  const [draft, setDraft] = useState("");
  const {
    messages,
    thinking,
    error,
    totals,
    last,
    responses,
    loaded,
    send,
    clear,
  } = useChat();

  const submit = (text: string) => {
    setDraft("");
    void send(text);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar />
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 min-[761px]:h-[calc(100dvh-70px)] max-[760px]:flex-col">
        <section
          aria-labelledby="chat-title"
          className="flex min-h-[calc(100dvh-60px)] min-w-0 flex-1 flex-col bg-card min-[761px]:min-h-0"
        >
          <ConversationHeader onClear={clear} />
          <div className="min-h-[310px] flex-1 overflow-y-auto px-12 py-9 max-[1100px]:px-7 max-[760px]:px-5 max-[760px]:py-6">
            {messages.length > 0 ? (
              <MessageList messages={messages} thinking={thinking} error={error} />
            ) : (
              // Wait for the load effect so saved chats do not flash the suggestions.
              loaded && <EmptyState onSelectSuggestion={submit} />
            )}
          </div>
          <Composer
            value={draft}
            onChange={setDraft}
            onSubmit={() => submit(draft)}
            disabled={thinking}
          />
        </section>
        <aside
          aria-label="Usage"
          className="w-80 flex-none border-l border-border bg-background max-[1100px]:w-[285px] min-[761px]:overflow-y-auto max-[760px]:w-full max-[760px]:border-t max-[760px]:border-l-0"
        >
          <UsagePanel totals={totals} last={last} responses={responses} />
        </aside>
      </main>
    </div>
  );
};

export default ChatWorkspace;
