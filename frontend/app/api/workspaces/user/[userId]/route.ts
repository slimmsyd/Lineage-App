import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser, toWorkspaceWithFamily, workspaceInclude } from "@/lib/familyWorkspace";

export async function GET(
  _request: Request,
  { params }: { params: { userId: string } }
) {
  const user = await findSessionUser();
  if (!user || user.id !== params.userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const membership = await prisma.workspaceMember.findFirst({
    where: { userId: user.id },
    include: { workspace: { include: workspaceInclude } },
    orderBy: { joinedAt: "asc" },
  });
  if (!membership) {
    return NextResponse.json({ success: false, error: "Workspace not found" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    workspace: await toWorkspaceWithFamily(membership.workspace),
  });
}
