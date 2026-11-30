import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireWorkspaceMember } from "@/lib/workspace-access";
import { listPersonMemories, pageLimit } from "@/lib/memories";

export async function GET(
  request: Request,
  { params }: { params: { personId: string } }
) {
  try {
    const person = await prisma.person.findUnique({
      where: { id: params.personId },
      select: { id: true, workspaceId: true },
    });
    if (!person) {
      return NextResponse.json({ success: false, error: "Person not found" }, { status: 404 });
    }
    const access = await requireWorkspaceMember(person.workspaceId);
    if ("response" in access) {
      return access.response;
    }

    const url = new URL(request.url);
    const page = await listPersonMemories(
      person.id,
      url.searchParams.get("cursor"),
      pageLimit(url.searchParams.get("limit"))
    );
    return NextResponse.json({ success: true, ...page });
  } catch (error) {
    console.error("Error listing person memories:", error);
    return NextResponse.json(
      { success: false, error: "Failed to list memories" },
      { status: 500 }
    );
  }
}
