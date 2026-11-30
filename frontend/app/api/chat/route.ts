import { NextResponse } from "next/server";
import { complete } from "@/lib/ai";
import type { AiMessage } from "@/lib/ai";

interface IncomingMessage {
  type?: string;
  role?: string;
  content?: string;
}

function toAiMessages(messages: IncomingMessage[]): AiMessage[] {
  return messages.map((message) => {
    const role =
      message.role === "system" ||
      message.role === "user" ||
      message.role === "assistant"
        ? message.role
        : message.type === "user"
          ? "user"
          : "assistant";

    return {
      role,
      content: String(message.content ?? ""),
    };
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const result = await complete({
      purpose: "chat",
      messages: toAiMessages(messages),
    });

    if (!result.configured) {
      return NextResponse.json({
        success: false,
        message: result.message,
        error: result.message,
      });
    }

    return NextResponse.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to process chat request";
    return NextResponse.json(
      { success: false, message, error: message },
      { status: 500 }
    );
  }
}
