import { MAX_BODY_BYTES } from "@/lib/chatLimits";

export type GuardFailure = { status: number; error: string };
export type BodyResult =
  | { ok: true; body: unknown }
  | { ok: false; failure: GuardFailure };

const fail = (status: number, error: string): { ok: false; failure: GuardFailure } => ({
  ok: false,
  failure: { status, error },
});

const TOO_LARGE = `The request body is larger than ${MAX_BODY_BYTES} bytes.`;

/** Accepts `application/json`, with or without parameters such as `; charset=utf-8`. */
function isJsonContentType(header: string | null): boolean {
  if (!header) return false;
  return header.split(";")[0].trim().toLowerCase() === "application/json";
}

/** An absent Origin is allowed; a present one must have the same host as the request. */
function isSameOrigin(origin: string | null, host: string | null): boolean {
  if (origin === null) return true;
  if (!host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

/**
 * Checks Origin, Content-Type and Content-Length, then reads and parses the body.
 * The size is enforced while streaming: the read is cancelled once the cap is passed.
 */
export async function readChatBody(request: Request): Promise<BodyResult> {
  if (!isSameOrigin(request.headers.get("origin"), request.headers.get("host"))) {
    return fail(403, "Cross-origin requests are not allowed.");
  }
  if (!isJsonContentType(request.headers.get("content-type"))) {
    return fail(415, "The Content-Type must be application/json.");
  }
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return fail(413, TOO_LARGE);
  }

  if (request.body === null) {
    return fail(400, "The request body must be valid JSON.");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return fail(413, TOO_LARGE);
      }
      chunks.push(value);
    }
  } catch {
    return fail(400, "The request body could not be read.");
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const text = new TextDecoder().decode(bytes);
  try {
    return { ok: true, body: JSON.parse(text) };
  } catch {
    return fail(400, "The request body must be valid JSON.");
  }
}

/** The key is sent in a header: it must be non-empty printable ASCII without spaces. */
export function isValidApiKey(key: string | undefined): key is string {
  return key !== undefined && /^[\x21-\x7e]+$/.test(key);
}
