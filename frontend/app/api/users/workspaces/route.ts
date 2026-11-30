import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser, toWorkspaceWithFamily, workspaceInclude } from "@/lib/familyWorkspace";
import { normalizeEmail } from "@/lib/invitations";

export async function GET(request: Request) {
  const user = await findSessionUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const email = new URL(request.url).searchParams.get("email");
  if (email && normalizeEmail(email) !== normalizeEmail(user.email)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
  }

  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: user.id },
    include: { workspace: { include: workspaceInclude } },
    orderBy: { joinedAt: "asc" },
  });
  const workspaces = await Promise.all(
    memberships.map(async (membership) => ({
      workspaceId: await toWorkspaceWithFamily(membership.workspace),
      role: membership.role,
    }))
  );
  return NextResponse.json({
    success: true,
    workspaces,
    primaryWorkspaceId: user.primaryWorkspaceId ?? workspaces[0]?.workspaceId.id ?? null,
  });
}
