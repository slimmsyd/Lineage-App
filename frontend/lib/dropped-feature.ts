import { NextResponse } from "next/server";

export function droppedFeature(name: string) {
  return NextResponse.json(
    { success: false, error: `${name} is no longer part of Kinnected` },
    { status: 410 }
  );
}
