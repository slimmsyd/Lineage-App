import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageMembers, requireWorkspaceMember } from "@/lib/workspace-access";

export async function PUT(
  request: Request,
  { params }: { params: { workspaceId: string } }
) {
  const access = await requireWorkspaceMember(params.workspaceId);
  if ("response" in access) {
    return access.response;
  }
  if (!canManageMembers(access.membership)) {
    return NextResponse.json(
      { success: false, error: "Only admins can update workspace settings" },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 80) {
    return NextResponse.json(
      { success: false, error: "A workspace name is required" },
      { status: 400 }
    );
  }

  const workspace = await prisma.workspace.update({
    where: { id: params.workspaceId },
    data: { name },
  });
  return NextResponse.json({ success: true, workspace });
}
