import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageMembers, requireWorkspaceMember } from "@/lib/workspace-access";

export async function DELETE(
  _request: Request,
  { params }: { params: { workspaceId: string; invitationId: string } }
) {
  try {
    const access = await requireWorkspaceMember(params.workspaceId);
    if ("response" in access) {
      return access.response;
    }
    if (!canManageMembers(access.membership)) {
      return NextResponse.json(
        { success: false, error: "Only an admin can revoke an invitation" },
        { status: 403 }
      );
    }

    const invitation = await prisma.invitation.findFirst({
      where: { id: params.invitationId, workspaceId: params.workspaceId },
    });
    if (!invitation) {
      return NextResponse.json(
        { success: false, error: "Invitation not found" },
        { status: 404 }
      );
    }
    if (invitation.status === "accepted") {
      return NextResponse.json(
        { success: false, error: "An accepted invitation cannot be revoked" },
        { status: 400 }
      );
    }
    if (invitation.status === "pending") {
      await prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: "expired" },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error revoking invitation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to revoke invitation" },
      { status: 500 }
    );
  }
}
