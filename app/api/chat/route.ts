import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  safeValidateUIMessages,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { z } from "zod";

import {
  chatIsConfigured,
  chatMaxOutputTokens,
  chatModel,
  readKnowledge,
} from "../../lib/chat-config";
import { systemPrompt } from "../../lib/chat-prompt";

const bodySchema = z.object({ messages: z.unknown() });

export async function POST(request: Request) {
  if (!chatIsConfigured()) {
    return Response.json({ error: "chat_misconfigured" }, { status: 500 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "chat_bad_request" }, { status: 400 });
  }

  const validated = await safeValidateUIMessages<UIMessage>({
    messages: parsed.data.messages,
  });
  if (!validated.success || validated.data.length === 0) {
    return Response.json({ error: "chat_bad_request" }, { status: 400 });
  }

  const result = streamText({
    maxOutputTokens: chatMaxOutputTokens,
    messages: await convertToModelMessages(validated.data),
    model: chatModel,
    // The notes stay on the server: only the answer is streamed to the visitor.
    system: systemPrompt(await readKnowledge()),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      onError: (error) => (error instanceof Error ? error.message : "chat_failed"),
      stream: result.stream,
    }),
  });
}
