import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireWorkspaceMember } from "@/lib/workspace-access";
import { deleteMemoryRecord, signMemoryAssets } from "@/lib/memories";

async function loadMemory(memoryId: string) {
  return prisma.memory.findUnique({
    where: { id: memoryId },
    include: { personTags: { include: { person: { select: { id: true, name: true } } } } },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: { memoryId: string } }
) {
  const memory = await loadMemory(params.memoryId);
  if (!memory?.workspaceId) {
    return NextResponse.json({ success: false, error: "Memory not found" }, { status: 404 });
  }
  const access = await requireWorkspaceMember(memory.workspaceId);
  if ("response" in access) {
    return access.response;
  }
  const [asset] = await signMemoryAssets([memory]);
  return NextResponse.json({ success: true, asset });
}

export async function PATCH(
  request: Request,
  { params }: { params: { memoryId: string } }
) {
  try {
    const memory = await loadMemory(params.memoryId);
    if (!memory?.workspaceId) {
      return NextResponse.json({ success: false, error: "Memory not found" }, { status: 404 });
    }
    const access = await requireWorkspaceMember(memory.workspaceId);
    if ("response" in access) {
      return access.response;
    }
    if (memory.userId !== access.user.id && access.membership.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Only the uploader or an admin can edit this memory" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const data: { description?: string | null; story?: string | null; location?: string | null; memoryDate?: Date | null } = {};
    if ("description" in body) {
      data.description = typeof body.description === "string" ? body.description : null;
    }
    if ("caption" in body) {
      data.description = typeof body.caption === "string" ? body.caption : null;
    }
    if ("story" in body) {
      data.story = typeof body.story === "string" ? body.story : null;
    }
    if ("location" in body) {
      data.location = typeof body.location === "string" ? body.location : null;
    }
    if ("date" in body || "memoryDate" in body) {
      const raw = body.date ?? body.memoryDate;
      if (raw === null || raw === "") {
        data.memoryDate = null;
      } else if (typeof raw === "string") {
        const parsed = new Date(raw);
        if (!Number.isNaN(parsed.getTime())) {
          data.memoryDate = parsed;
        }
      }
    }

    const updated = await prisma.memory.update({
      where: { id: memory.id },
      data,
      include: { personTags: { include: { person: { select: { id: true, name: true } } } } },
    });
    const [asset] = await signMemoryAssets([updated]);
    return NextResponse.json({ success: true, asset });
  } catch (error) {
    console.error("Error updating memory:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update memory" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { memoryId: string } }
) {
  try {
    const memory = await loadMemory(params.memoryId);
    if (!memory?.workspaceId) {
      return NextResponse.json({ success: false, error: "Memory not found" }, { status: 404 });
    }
    const access = await requireWorkspaceMember(memory.workspaceId);
    if ("response" in access) {
      return access.response;
    }
    if (memory.userId !== access.user.id && access.membership.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Only the uploader or an admin can delete this memory" },
        { status: 403 }
      );
    }
    await deleteMemoryRecord(memory);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting memory:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete memory" },
      { status: 500 }
    );
  }
}
