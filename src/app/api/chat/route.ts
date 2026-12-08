import { parseChatRequest } from "@/lib/chatRequest";
import { callGroq } from "@/lib/groqClient";
import { NOT_CONFIGURED } from "@/lib/groqErrors";
import { isValidApiKey, readChatBody } from "@/lib/requestGuards";
import type { ChatApiError, ChatApiSuccess } from "@/types/chat-api";

function errorResponse(status: number, error: string): Response {
  const body: ChatApiError = { error };
  return Response.json(body, { status });
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!isValidApiKey(apiKey)) {
    return errorResponse(NOT_CONFIGURED.status, NOT_CONFIGURED.message);
  }

  const read = await readChatBody(request);
  if (!read.ok) return errorResponse(read.failure.status, read.failure.error);

  const parsed = parseChatRequest(read.body);
  if (!parsed.ok) return errorResponse(400, parsed.error);

  const result = await callGroq(parsed.messages, apiKey, request.signal);
  if (!result.ok) return errorResponse(result.error.status, result.error.message);

  const success: ChatApiSuccess = result.data;
  return Response.json(success);
}
