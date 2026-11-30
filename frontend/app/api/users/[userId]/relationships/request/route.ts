import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";
import { canonicalWrite } from "@/lib/relationship-graph";
import { ensurePersonForMember } from "@/lib/invitations";

export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  const user = await findSessionUser();
  if (!user || user.id !== params.userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const toUserId = typeof body?.toUserId === "string" ? body.toUserId : "";
  const relationship = typeof body?.relationship === "string" ? body.relationship : "parent";
  const other = await prisma.user.findUnique({ where: { id: toUserId } });
  if (!other) {
    return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
  }
  const shared = await prisma.workspaceMember.findFirst({
    where: {
      userId: other.id,
      workspaceId: { in: (await prisma.workspaceMember.findMany({ where: { userId: user.id }, select: { workspaceId: true } })).map((row) => row.workspaceId) },
    },
  });
  if (!shared) {
    return NextResponse.json({ success: false, error: "No shared workspace" }, { status: 400 });
  }
  const fromPerson = await ensurePersonForMember(shared.workspaceId, user);
  const toPerson = await ensurePersonForMember(shared.workspaceId, other);
  const write = canonicalWrite(fromPerson.id, toPerson.id, relationship);
  if (!write || write.kind === "SIBLING") {
    return NextResponse.json({ success: false, error: "Unsupported relationship" }, { status: 400 });
  }
  const data = write.kind === "PARENT"
    ? { fromPersonId: write.parentId, toPersonId: write.childId, type: "PARENT" as const }
    : { fromPersonId: write.fromPersonId, toPersonId: write.toPersonId, type: "SPOUSE" as const };
  const row = await prisma.relationship.upsert({
    where: {
      workspaceId_fromPersonId_toPersonId_type: {
        workspaceId: shared.workspaceId,
        ...data,
      },
    },
    create: { workspaceId: shared.workspaceId, ...data, status: "PENDING", isActive: true },
    update: { status: "PENDING", isActive: true },
  });
  return NextResponse.json({ success: true, request: row });
}
