import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireWorkspaceMember } from "@/lib/workspace-access";
import { toWorkspaceWithFamily, workspaceInclude } from "@/lib/familyWorkspace";

export async function GET(
  _request: Request,
  { params }: { params: { workspaceId: string } }
) {
  const access = await requireWorkspaceMember(params.workspaceId);
  if ("response" in access) {
    return access.response;
  }
  const workspace = await prisma.workspace.findUnique({
    where: { id: params.workspaceId },
    include: workspaceInclude,
  });
  if (!workspace) {
    return NextResponse.json({ success: false, error: "Workspace not found" }, { status: 404 });
  }
  return NextResponse.json({
    success: true,
    workspace: await toWorkspaceWithFamily(workspace),
  });
}
