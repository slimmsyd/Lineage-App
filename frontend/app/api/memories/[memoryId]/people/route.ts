import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireWorkspaceMember } from "@/lib/workspace-access";
import { replaceMemoryTags, signMemoryAssets } from "@/lib/memories";

export async function PUT(
  request: Request,
  { params }: { params: { memoryId: string } }
) {
  try {
    const memory = await prisma.memory.findUnique({ where: { id: params.memoryId } });
    if (!memory?.workspaceId) {
      return NextResponse.json({ success: false, error: "Memory not found" }, { status: 404 });
    }
    const access = await requireWorkspaceMember(memory.workspaceId);
    if ("response" in access) {
      return access.response;
    }

    const body = await request.json();
    const personIds = Array.isArray(body?.personIds)
      ? body.personIds.filter((id: unknown): id is string => typeof id === "string")
      : [];
    await replaceMemoryTags(memory.id, memory.workspaceId, personIds);
    const updated = await prisma.memory.findUnique({
      where: { id: memory.id },
      include: { personTags: { include: { person: { select: { id: true, name: true } } } } },
    });
    const [asset] = await signMemoryAssets(updated ? [updated] : []);
    return NextResponse.json({ success: true, asset });
  } catch (error) {
    console.error("Error tagging memory:", error);
    return NextResponse.json(
      { success: false, error: "Failed to tag people" },
      { status: 500 }
    );
  }
}
