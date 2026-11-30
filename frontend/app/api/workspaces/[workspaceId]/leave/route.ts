import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { adminCount, requireWorkspaceMember } from "@/lib/workspace-access";

export async function POST(
  _request: Request,
  { params }: { params: { workspaceId: string } }
) {
  try {
    const access = await requireWorkspaceMember(params.workspaceId);
    if ("response" in access) {
      return access.response;
    }

    const { membership, user } = access;
    if (membership.userId === membership.workspace.creatorId) {
      const others = await prisma.workspaceMember.count({
        where: { workspaceId: params.workspaceId, userId: { not: user.id } },
      });
      if (others > 0) {
        return NextResponse.json(
          { success: false, error: "Transfer the workspace before the creator leaves" },
          { status: 400 }
        );
      }
    }
    if (membership.role === "admin") {
      const admins = await adminCount(params.workspaceId);
      const others = await prisma.workspaceMember.count({
        where: { workspaceId: params.workspaceId, userId: { not: user.id } },
      });
      if (admins <= 1 && others > 0) {
        return NextResponse.json(
          { success: false, error: "Choose another admin before leaving" },
          { status: 400 }
        );
      }
    }

    await prisma.$transaction([
      prisma.workspaceMember.delete({ where: { id: membership.id } }),
      prisma.user.updateMany({
        where: { id: user.id, primaryWorkspaceId: params.workspaceId },
        data: { primaryWorkspaceId: null },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error leaving workspace:", error);
    return NextResponse.json(
      { success: false, error: "Failed to leave the workspace" },
      { status: 500 }
    );
  }
}
