import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canonicalWrite } from "@/lib/relationship-graph";
import { ensurePersonForMember } from "@/lib/invitations";
import { requireWorkspaceMember } from "@/lib/workspace-access";

export async function POST(
  request: Request,
  { params }: { params: { workspaceId: string; memberId: string } }
) {
  const access = await requireWorkspaceMember(params.workspaceId);
  if ("response" in access) {
    return access.response;
  }

  const body = await request.json().catch(() => ({}));
  const relationship = typeof body?.relationship === "string" ? body.relationship : "";
  const target = await prisma.user.findUnique({ where: { id: params.memberId } });
  if (!target) {
    return NextResponse.json({ success: false, error: "Member not found" }, { status: 404 });
  }

  const fromPerson = await ensurePersonForMember(params.workspaceId, access.user);
  const toPerson = await ensurePersonForMember(params.workspaceId, target);
  const write = canonicalWrite(fromPerson.id, toPerson.id, relationship);
  if (!write || write.kind === "SIBLING") {
    return NextResponse.json(
      { success: false, error: "Use a parent, child, or spouse link" },
      { status: 400 }
    );
  }

  if (write.kind === "PARENT") {
    await prisma.relationship.upsert({
      where: {
        workspaceId_fromPersonId_toPersonId_type: {
          workspaceId: params.workspaceId,
          fromPersonId: write.parentId,
          toPersonId: write.childId,
          type: "PARENT",
        },
      },
      create: {
        workspaceId: params.workspaceId,
        fromPersonId: write.parentId,
        toPersonId: write.childId,
        type: "PARENT",
        status: "ACCEPTED",
        isActive: true,
      },
      update: { isActive: true, status: "ACCEPTED" },
    });
  } else {
    await prisma.relationship.upsert({
      where: {
        workspaceId_fromPersonId_toPersonId_type: {
          workspaceId: params.workspaceId,
          fromPersonId: write.fromPersonId,
          toPersonId: write.toPersonId,
          type: "SPOUSE",
        },
      },
      create: {
        workspaceId: params.workspaceId,
        fromPersonId: write.fromPersonId,
        toPersonId: write.toPersonId,
        type: "SPOUSE",
        status: "ACCEPTED",
        isActive: true,
      },
      update: { isActive: true, status: "ACCEPTED" },
    });
  }

  return NextResponse.json({ success: true });
}
