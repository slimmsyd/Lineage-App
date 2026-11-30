import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";
import { normalizeEmail } from "@/lib/invitations";

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await findSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const invitation = await prisma.invitation.findUnique({ where: { id: params.id } });
    if (!invitation) {
      return NextResponse.json(
        { success: false, error: "Invitation not found" },
        { status: 404 }
      );
    }
    if (normalizeEmail(invitation.email) !== normalizeEmail(user.email)) {
      return NextResponse.json(
        { success: false, error: "Not authorized to decline this invitation" },
        { status: 403 }
      );
    }
    if (invitation.status === "pending") {
      await prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: "expired" },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error declining invitation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to decline invitation" },
      { status: 500 }
    );
  }
}
