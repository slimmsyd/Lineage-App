import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";
import { canonicalWrite } from "@/lib/relationship-graph";
import { ensurePersonForMember } from "@/lib/invitations";

async function sharedWorkspace(userId: string, otherUserId: string) {
  const mine = await prisma.workspaceMember.findMany({
    where: { userId },
    select: { workspaceId: true },
  });
  const ids = mine.map((row) => row.workspaceId);
  return prisma.workspaceMember.findFirst({
    where: { userId: otherUserId, workspaceId: { in: ids } },
    select: { workspaceId: true },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: { userId: string } }
) {
  const user = await findSessionUser();
  if (!user || user.id !== params.userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const people = await prisma.person.findMany({
    where: { userId: user.id },
    select: { id: true },
  });
  const personIds = people.map((person) => person.id);
  const edges = await prisma.relationship.findMany({
    where: {
      isActive: true,
      OR: [{ fromPersonId: { in: personIds } }, { toPersonId: { in: personIds } }],
    },
  });
  return NextResponse.json({ success: true, relationships: edges });
}

export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  const user = await findSessionUser();
  if (!user || user.id !== params.userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const relatedUserId = typeof body?.relatedUserId === "string" ? body.relatedUserId : "";
  const relationship = typeof body?.relationship === "string" ? body.relationship : "";
  const other = await prisma.user.findUnique({ where: { id: relatedUserId } });
  const shared = other ? await sharedWorkspace(user.id, other.id) : null;
  if (!other || !shared) {
    return NextResponse.json(
      { success: false, error: "Both people need to share a workspace" },
      { status: 400 }
    );
  }
  const fromPerson = await ensurePersonForMember(shared.workspaceId, user);
  const toPerson = await ensurePersonForMember(shared.workspaceId, other);
  const write = canonicalWrite(fromPerson.id, toPerson.id, relationship);
  if (!write || write.kind === "SIBLING") {
    return NextResponse.json(
      { success: false, error: "Use a parent, child, or spouse link" },
      { status: 400 }
    );
  }
  const row = write.kind === "PARENT"
    ? await prisma.relationship.upsert({
        where: {
          workspaceId_fromPersonId_toPersonId_type: {
            workspaceId: shared.workspaceId,
            fromPersonId: write.parentId,
            toPersonId: write.childId,
            type: "PARENT",
          },
        },
        create: {
          workspaceId: shared.workspaceId,
          fromPersonId: write.parentId,
          toPersonId: write.childId,
          type: "PARENT",
          status: "ACCEPTED",
          isActive: true,
        },
        update: { status: "ACCEPTED", isActive: true },
      })
    : await prisma.relationship.upsert({
        where: {
          workspaceId_fromPersonId_toPersonId_type: {
            workspaceId: shared.workspaceId,
            fromPersonId: write.fromPersonId,
            toPersonId: write.toPersonId,
            type: "SPOUSE",
          },
        },
        create: {
          workspaceId: shared.workspaceId,
          fromPersonId: write.fromPersonId,
          toPersonId: write.toPersonId,
          type: "SPOUSE",
          status: "ACCEPTED",
          isActive: true,
        },
        update: { status: "ACCEPTED", isActive: true },
      });
  return NextResponse.json({ success: true, relationship: row });
}
