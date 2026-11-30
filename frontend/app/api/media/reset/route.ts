import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { success: false, error: "Memories are stored per workspace and are not dropped from this route" },
    { status: 405 }
  );
}
