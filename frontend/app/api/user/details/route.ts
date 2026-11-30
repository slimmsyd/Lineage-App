import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import { accountUserForClient } from "@/lib/account-user";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return new NextResponse(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { memberships: true },
    });

    if (!user) {
      return new NextResponse(
        JSON.stringify({ error: "User not found in database" }),
        { status: 404 }
      );
    }

    const account = await accountUserForClient(user);

    const userData = {
      id: user.id,
      name: user.name || session.user.name || "",
      email: user.email,
      avatar: account.profileImage || session.user.image || "/dashboard/avatar.jpeg",
      rewardPoints: 0,
      role: user.role || "member",
      familyRole: user.familyRole || "Member",
      workspaces: user.memberships.map((membership) => ({
        workspaceId: membership.workspaceId,
        role: membership.role,
        joinedAt: membership.joinedAt.toISOString(),
      })),
      bio: user.bio || "",
      phoneNumber: user.phoneNumber || "",
      address: user.location || "",
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      primaryWallet: null,
    };

    return NextResponse.json(userData);
  } catch (error) {
    console.error("Error fetching user details:", error);
    return new NextResponse(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
    });
  }
}
