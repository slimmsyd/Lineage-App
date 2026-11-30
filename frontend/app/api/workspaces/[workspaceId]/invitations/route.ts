import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageMembers, requireWorkspaceMember } from "@/lib/workspace-access";

export async function GET(
  _request: Request,
  { params }: { params: { workspaceId: string } }
) {
  try {
    const access = await requireWorkspaceMember(params.workspaceId);
    if ("response" in access) {
      return access.response;
    }
    if (!canManageMembers(access.membership)) {
      return NextResponse.json(
        { success: false, error: "Only an admin can list invitations" },
        { status: 403 }
      );
    }

    const invitations = await prisma.invitation.findMany({
      where: { workspaceId: params.workspaceId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        expiresAt: true,
        acceptedAt: true,
        createdAt: true,
        invitedBy: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ success: true, invitations });
  } catch (error) {
    console.error("Error listing invitations:", error);
    return NextResponse.json(
      { success: false, error: "Failed to list invitations" },
      { status: 500 }
    );
  }
}
