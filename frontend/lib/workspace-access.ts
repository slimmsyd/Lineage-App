import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";

export async function requireWorkspaceMember(workspaceId: string) {
  const user = await findSessionUser();
  if (!user) {
    return {
      response: NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      ),
    };
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: user.id } },
    include: { workspace: { select: { id: true, creatorId: true, name: true } } },
  });
  if (!membership) {
    return {
      response: NextResponse.json(
        { success: false, error: "Workspace not found" },
        { status: 404 }
      ),
    };
  }

  return { user, membership };
}

export function canManageMembers(membership: {
  role: string;
  userId: string;
  workspace: { creatorId: string };
}) {
  return membership.role === "admin" || membership.userId === membership.workspace.creatorId;
}

export async function adminCount(workspaceId: string) {
  return prisma.workspaceMember.count({
    where: { workspaceId, role: "admin" },
  });
}
