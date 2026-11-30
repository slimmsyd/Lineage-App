import { NextResponse } from "next/server";
import { createWorkspaceMemory } from "@/lib/memories";
import { requireWorkspaceMember } from "@/lib/workspace-access";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const workspaceId = String(formData.get("workspaceId") ?? "");
    const file = formData.get("file");
    if (!workspaceId || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "workspaceId and file are required" },
        { status: 400 }
      );
    }
    const access = await requireWorkspaceMember(workspaceId);
    if ("response" in access) {
      return access.response;
    }

    const asset = await createWorkspaceMemory({
      workspaceId,
      userId: access.user.id,
      file,
      description: null,
      story: null,
      location: null,
      memoryDate: null,
      personIds: [],
    });

    return NextResponse.json({
      success: true,
      mediaId: asset.id,
      storage: "supabase",
      storagePath: asset.storagePath,
      url: asset.url,
    });
  } catch (error) {
    console.error("Error uploading media:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to upload file" },
      { status: 500 }
    );
  }
}
