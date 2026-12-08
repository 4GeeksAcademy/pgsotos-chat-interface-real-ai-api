/** Limits shared by the client (what it sends and stores) and the server route (what it accepts). */

/** Most messages the route accepts in one request. */
export const MAX_MESSAGES = 100;
/** Most messages the client sends per call: the last N of the history. */
export const MAX_HISTORY_SENT = 40;
/** Longest user message, matching the textarea `maxLength`. */
export const MAX_USER_CONTENT = 4000;
/** Longest assistant message accepted when it comes back in the history. */
export const MAX_ASSISTANT_CONTENT = 32000;
/** Largest request body the route reads, in bytes. */
export const MAX_BODY_BYTES = 200_000;
/** Most bytes of history the client sends per call (JSON, UTF-8); stays under MAX_BODY_BYTES with headroom. */
export const MAX_HISTORY_BYTES = 150_000;
