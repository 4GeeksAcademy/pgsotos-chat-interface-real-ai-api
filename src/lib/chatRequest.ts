import { MAX_ASSISTANT_CONTENT, MAX_MESSAGES, MAX_USER_CONTENT } from "@/lib/chatLimits";
import { isRecord } from "@/lib/guards";
import type { ChatRequestBody, ChatRequestMessage } from "@/types/chat-api";

export type ParsedChatRequest =
  | { ok: true; messages: ChatRequestBody }
  | { ok: false; error: string };

function fail(error: string): ParsedChatRequest {
  return { ok: false, error };
}

/** Validates the untrusted JSON body and keeps only role and content. */
export function parseChatRequest(body: unknown): ParsedChatRequest {
  if (!Array.isArray(body)) {
    return fail("The request body must be an array of messages.");
  }
  if (body.length === 0) {
    return fail("The conversation must contain at least one message.");
  }
  if (body.length > MAX_MESSAGES) {
    return fail(`The conversation can have at most ${MAX_MESSAGES} messages.`);
  }

  const messages: ChatRequestMessage[] = [];
  for (const [index, item] of body.entries()) {
    const position = index + 1;
    if (!isRecord(item)) {
      return fail(`Message ${position} must be an object.`);
    }
    const { role, content } = item;
    if (role !== "user" && role !== "assistant") {
      return fail(`Message ${position} has an invalid role; use "user" or "assistant".`);
    }
    if (typeof content !== "string" || content.length === 0) {
      return fail(`Message ${position} must have non-empty text content.`);
    }
    const maxLength = role === "user" ? MAX_USER_CONTENT : MAX_ASSISTANT_CONTENT;
    if (content.length > maxLength) {
      return fail(`Message ${position} is longer than ${maxLength} characters.`);
    }
    messages.push({ role, content });
  }

  if (messages[messages.length - 1].role !== "user") {
    return fail("The last message must come from the user.");
  }
  return { ok: true, messages };
}
