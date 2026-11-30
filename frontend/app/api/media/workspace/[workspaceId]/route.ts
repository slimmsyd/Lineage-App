import { NextResponse } from "next/server";
import { listWorkspaceMemories, pageLimit } from "@/lib/memories";
import { requireWorkspaceMember } from "@/lib/workspace-access";

export async function GET(
  request: Request,
  { params }: { params: { workspaceId: string } }
) {
  try {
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
    return NextResponse.json({ success: true, media: page.assets, ...page });
  } catch (error) {
    console.error("Error fetching workspace media:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch workspace media" },
      { status: 500 }
    );
  }
}
