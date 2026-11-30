import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";
import { normalizeEmail } from "@/lib/invitations";

export async function GET(
  _request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const user = await findSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }
    if (user.id !== params.userId && normalizeEmail(user.email) !== normalizeEmail(params.userId)) {
      return NextResponse.json(
        { success: false, error: "Not authorized to list these invitations" },
        { status: 403 }
      );
    }

    const invitations = await prisma.invitation.findMany({
      where: {
        email: normalizeEmail(user.email),
        status: "pending",
        expiresAt: { gt: new Date() },
      },
      include: {
        invitedBy: { select: { name: true, email: true } },
        workspace: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      invitations: invitations.map((invitation) => ({
        _id: invitation.id,
        id: invitation.id,
        inviterName: invitation.invitedBy.name,
        inviterEmail: invitation.invitedBy.email,
        workspaceName: invitation.workspace.name,
        createdAt: invitation.createdAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching pending invitations:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch pending invitations" },
      { status: 500 }
    );
  }
}
