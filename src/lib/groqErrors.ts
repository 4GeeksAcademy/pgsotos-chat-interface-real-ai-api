export type FriendlyError = { status: number; message: string };

export const CLIENT_CANCELLED: FriendlyError = {
  status: 499,
  message: "The request was cancelled.",
};
export const UNREACHABLE: FriendlyError = {
  status: 504,
  message: "Could not reach the AI provider. Please try again.",
};
export const BAD_UPSTREAM_SHAPE: FriendlyError = {
  status: 502,
  message: "The AI provider returned an unexpected response.",
};
export const NOT_CONFIGURED: FriendlyError = {
  status: 500,
  message: "The server is not configured: the AI provider key is missing.",
};

/** Maps an upstream HTTP error status to a friendly message. Never includes the upstream body. */
export function mapUpstreamStatus(status: number): FriendlyError {
  if (status === 401 || status === 403) {
    return { status: 502, message: "The AI provider rejected the server's API key." };
  }
  if (status === 429) {
    return {
      status: 429,
      message: "The AI provider rate limit was reached. Try again shortly.",
    };
  }
  if (status >= 500) {
    return { status: 502, message: "The AI provider is currently unavailable." };
  }
  return { status: 502, message: "The AI provider rejected the request." };
}
