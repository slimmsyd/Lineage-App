import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Favorites are listed at /api/users/[userId]/favorites" },
    { status: 410 }
  );
}

export async function POST() {
  return NextResponse.json(
    { success: false, error: "Favorites are updated at /api/users/[userId]/favorites" },
    { status: 410 }
  );
}
