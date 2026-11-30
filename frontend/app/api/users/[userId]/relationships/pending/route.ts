import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";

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
  const requests = personIds.length
    ? await prisma.relationship.findMany({
        where: {
          status: "PENDING",
          OR: [{ fromPersonId: { in: personIds } }, { toPersonId: { in: personIds } }],
        },
      })
    : [];
  return NextResponse.json({ success: true, requests });
}
