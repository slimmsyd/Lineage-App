import { NextResponse } from "next/server";
import { complete } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name : "there";
    const timeRemaining = body?.timeRemaining ?? {};
    const lifeProgress = body?.lifeProgress ?? {};

    const result = await complete({
      purpose: "life-clock",
      messages: [
        {
          role: "user",
          content: JSON.stringify({ name, timeRemaining, lifeProgress }),
        },
      ],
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
      audio: result.audioBase64,
      contentType: result.contentType,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to process life-clock request";
    return NextResponse.json(
      { success: false, message, error: message },
      { status: 500 }
    );
  }
}
