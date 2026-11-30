import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";

export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  const user = await findSessionUser();
  if (!user || user.id !== params.userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const id = typeof body?.id === "string" ? body.id : typeof body?.requestId === "string" ? body.requestId : "";
  const accept = body?.status === "accepted" || body?.accept === true;
  const row = await prisma.relationship.findFirst({
    where: { id, status: "PENDING" },
    include: { fromPerson: true, toPerson: true },
  });
  if (!row || (row.fromPerson.userId !== user.id && row.toPerson.userId !== user.id)) {
    return NextResponse.json({ success: false, error: "Request not found" }, { status: 404 });
  }
  const updated = await prisma.relationship.update({
    where: { id: row.id },
    data: accept
      ? { status: "ACCEPTED", isActive: true }
      : { status: "REJECTED", isActive: false },
  });
  return NextResponse.json({ success: true, relationship: updated });
}
