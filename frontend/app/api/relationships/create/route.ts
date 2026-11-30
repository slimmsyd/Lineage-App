import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canonicalWrite } from "@/lib/relationship-graph";
import { ensurePersonForMember } from "@/lib/invitations";
import { requireWorkspaceMember } from "@/lib/workspace-access";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const workspaceId = typeof body?.workspaceId === "string" ? body.workspaceId : "";
  const toUserId = typeof body?.toUserId === "string" ? body.toUserId : "";
  const relationship = typeof body?.relationship === "string" ? body.relationship : "";
  const access = await requireWorkspaceMember(workspaceId);
  if ("response" in access) {
    return access.response;
  }
  const other = await prisma.user.findUnique({ where: { id: toUserId } });
  if (!other) {
    return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
  }
  const fromPerson = await ensurePersonForMember(workspaceId, access.user);
  const toPerson = await ensurePersonForMember(workspaceId, other);
  const write = canonicalWrite(fromPerson.id, toPerson.id, relationship);
  if (!write || write.kind === "SIBLING") {
    return NextResponse.json({ success: false, error: "Unsupported relationship" }, { status: 400 });
  }
  const data = write.kind === "PARENT"
    ? { fromPersonId: write.parentId, toPersonId: write.childId, type: "PARENT" as const }
    : { fromPersonId: write.fromPersonId, toPersonId: write.toPersonId, type: "SPOUSE" as const };
  const row = await prisma.relationship.create({
    data: { workspaceId, ...data, status: "ACCEPTED", isActive: true },
  });
  return NextResponse.json({ success: true, relationship: row });
}
