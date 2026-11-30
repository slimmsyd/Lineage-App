import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import {
  ensureUnlinkedPerson,
  hashInviteToken,
  inviteExpiry,
  newInviteToken,
  normalizeEmail,
} from "@/lib/invitations";
import { canManageMembers, requireWorkspaceMember } from "@/lib/workspace-access";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const workspaceId = typeof body?.workspaceId === "string" ? body.workspaceId : "";
    const email = typeof body?.email === "string" ? normalizeEmail(body.email) : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const role = body?.role === "admin" ? "admin" : "member";

    if (!workspaceId || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Workspace and email are required" },
        { status: 400 }
      );
    }

    const access = await requireWorkspaceMember(workspaceId);
    if ("response" in access) {
      return access.response;
    }
    if (!canManageMembers(access.membership)) {
      return NextResponse.json(
        { success: false, error: "Only an admin can invite members" },
        { status: 403 }
      );
    }

    const invitedUser = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
    });
    if (invitedUser) {
      const already = await prisma.workspaceMember.findUnique({
        where: {
          workspaceId_userId: { workspaceId, userId: invitedUser.id },
        },
      });
      if (already) {
        return NextResponse.json(
          { success: false, error: "User is already a member" },
          { status: 400 }
        );
      }
    } else {
      await ensureUnlinkedPerson(workspaceId, email);
    }

    const pending = await prisma.invitation.findFirst({
      where: {
        workspaceId,
        email,
        status: "pending",
        expiresAt: { gt: new Date() },
      },
    });
    if (pending) {
      return NextResponse.json({
        success: true,
        isExistingUser: Boolean(invitedUser),
        message: "Invitation already pending",
      });
    }

    const token = newInviteToken();
    await prisma.invitation.create({
      data: {
        workspaceId,
        email,
        token: hashInviteToken(token),
        role,
        status: "pending",
        invitedById: access.user.id,
        expiresAt: inviteExpiry(),
      },
    });

    if (!invitedUser) {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL
        || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://www.kinnected.life");
      const inviteUrl = `${baseUrl}/invite/accept/${token}`;
      try {
        await sendEmail({
          to: email,
          subject: `${access.user.name} invited you to join their family workspace`,
          html: `
            <div>
              <h1>You've been invited to join a family workspace!</h1>
              <p>${access.user.name} (${access.user.email}) has invited you to join their family workspace on Kinnected.</p>
              ${message ? `<p>Message from ${access.user.name}:</p><p>${message}</p>` : ""}
              <p>Click the link below to accept the invitation:</p>
              <a href="${inviteUrl}">${inviteUrl}</a>
            </div>
          `,
        });
      } catch (error) {
        console.error("Error sending invitation email:", error);
      }
    }

    return NextResponse.json({
      success: true,
      isExistingUser: Boolean(invitedUser),
      message: invitedUser ? "Pending invitation created" : "Invitation sent successfully",
    });
  } catch (error) {
    console.error("Error sending invitation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send invitation" },
      { status: 500 }
    );
  }
}
