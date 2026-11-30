import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashInviteToken } from "@/lib/invitations";

export async function GET(
  _request: Request,
  { params }: { params: { token: string } }
) {
  try {
    const invitation = await prisma.invitation.findUnique({
      where: { token: hashInviteToken(params.token) },
      include: {
        workspace: { select: { id: true, name: true } },
        invitedBy: { select: { name: true, email: true } },
      },
    });

    if (!invitation) {
      return NextResponse.json(
        { success: false, error: "Invalid invitation token" },
        { status: 404 }
      );
    }
    if (invitation.expiresAt < new Date() || invitation.status === "expired") {
      return NextResponse.json(
        { success: false, error: "Invitation has expired" },
        { status: 400 }
      );
    }
    if (invitation.status === "accepted") {
      return NextResponse.json(
        { success: false, error: "Invitation has already been accepted" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      invitation: {
        email: invitation.email,
        workspace: {
          id: invitation.workspace.id,
          name: invitation.workspace.name,
        },
        inviter: {
          name: invitation.invitedBy.name,
          email: invitation.invitedBy.email,
        },
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (error) {
    console.error("Error validating invitation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to validate invitation" },
      { status: 500 }
    );
  }
}
