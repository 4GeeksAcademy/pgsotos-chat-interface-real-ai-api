import { parseChatRequest } from "@/lib/chatRequest";
import { callGroq } from "@/lib/groqClient";
import { NOT_CONFIGURED } from "@/lib/groqErrors";
import type { ChatApiError, ChatApiSuccess } from "@/types/chat-api";

function errorResponse(status: number, error: string): Response {
  const body: ChatApiError = { error };
  return Response.json(body, { status });
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return errorResponse(NOT_CONFIGURED.status, NOT_CONFIGURED.message);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "The request body must be valid JSON.");
  }

  const parsed = parseChatRequest(body);
  if (!parsed.ok) return errorResponse(400, parsed.error);

  const result = await callGroq(parsed.messages, apiKey, request.signal);
  if (!result.ok) return errorResponse(result.error.status, result.error.message);

  const success: ChatApiSuccess = result.data;
  return Response.json(success);
}
