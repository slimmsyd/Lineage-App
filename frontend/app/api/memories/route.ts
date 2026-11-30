import { NextResponse } from "next/server";
import { requireWorkspaceMember } from "@/lib/workspace-access";
import { createWorkspaceMemory, listWorkspaceMemories, pageLimit } from "@/lib/memories";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const workspaceId = url.searchParams.get("workspaceId") ?? "";
    if (!workspaceId) {
      return NextResponse.json(
        { success: false, error: "workspaceId is required" },
        { status: 400 }
      );
    }
    const access = await requireWorkspaceMember(workspaceId);
    if ("response" in access) {
      return access.response;
    }

    const page = await listWorkspaceMemories(
      workspaceId,
      url.searchParams.get("cursor"),
      pageLimit(url.searchParams.get("limit"))
    );
    return NextResponse.json({ success: true, ...page });
  } catch (error) {
    console.error("Error listing memories:", error);
    return NextResponse.json(
      { success: false, error: "Failed to list memories" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const workspaceId = String(formData.get("workspaceId") ?? "");
    const file = formData.get("file");
    if (!workspaceId) {
      return NextResponse.json(
        { success: false, error: "workspaceId is required" },
        { status: 400 }
      );
    }
    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "File is required" },
        { status: 400 }
      );
    }
    const access = await requireWorkspaceMember(workspaceId);
    if ("response" in access) {
      return access.response;
    }

    const peopleRaw = formData.get("people");
    let personIds: string[] = [];
    if (typeof peopleRaw === "string" && peopleRaw.trim()) {
      const parsed = JSON.parse(peopleRaw) as Array<{ id?: string }>;
      personIds = parsed.map((person) => person.id).filter((id): id is string => Boolean(id));
    }
    const dateRaw = formData.get("date");
    const memoryDate = typeof dateRaw === "string" && dateRaw.trim() ? new Date(dateRaw) : null;
    const asset = await createWorkspaceMemory({
      workspaceId,
      userId: access.user.id,
      file,
      description: String(formData.get("description") ?? "") || null,
      story: String(formData.get("story") ?? "") || null,
      location: String(formData.get("location") ?? "") || null,
      memoryDate: memoryDate && !Number.isNaN(memoryDate.getTime()) ? memoryDate : null,
      personIds,
    });
    return NextResponse.json({ success: true, asset, mediaId: asset.id, storage: "supabase" });
  } catch (error) {
    console.error("Error creating memory:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to create memory" },
      { status: 500 }
    );
  }
}
