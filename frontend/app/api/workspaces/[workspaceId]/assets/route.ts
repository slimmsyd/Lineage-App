import { NextResponse } from "next/server";
import { listWorkspaceMemories, pageLimit, deleteMemoryRecord } from "@/lib/memories";
import { requireWorkspaceMember } from "@/lib/workspace-access";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: { workspaceId: string } }
) {
  const access = await requireWorkspaceMember(params.workspaceId);
  if ("response" in access) {
    return access.response;
  }
  const url = new URL(request.url);
  const page = await listWorkspaceMemories(
    params.workspaceId,
    url.searchParams.get("cursor"),
    pageLimit(url.searchParams.get("limit"))
  );
  return NextResponse.json({ success: true, ...page });
}

export async function DELETE(
  request: Request,
  { params }: { params: { workspaceId: string } }
) {
  const access = await requireWorkspaceMember(params.workspaceId);
  if ("response" in access) {
    return access.response;
  }
  const assetId = new URL(request.url).searchParams.get("assetId") ?? "";
  const memory = await prisma.memory.findFirst({
    where: { id: assetId, workspaceId: params.workspaceId },
  });
  if (!memory) {
    return NextResponse.json({ success: false, error: "Memory not found" }, { status: 404 });
  }
  if (memory.userId !== access.user.id && access.membership.role !== "admin") {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
  }
  await deleteMemoryRecord(memory);
  return NextResponse.json({ success: true });
}
