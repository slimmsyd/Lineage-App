import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { accountUserForClient, accountUserInclude } from "@/lib/account-user";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const email = req.nextUrl.searchParams.get("email");
    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email is required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: accountUserInclude,
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: await accountUserForClient(user),
    });
  } catch (error: unknown) {
    console.error("Error fetching current user:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch user";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
