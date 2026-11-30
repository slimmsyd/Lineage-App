import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser, toWorkspaceWithFamily, workspaceInclude } from "@/lib/familyWorkspace";
import { acceptInvitationForUser, ensurePersonForMember, normalizeEmail } from "@/lib/invitations";
import { canManageMembers, requireWorkspaceMember } from "@/lib/workspace-access";

export async function GET(
  _request: Request,
  { params }: { params: { workspaceId: string } }
) {
  try {
    const user = await findSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: params.workspaceId },
      include: workspaceInclude,
    });

    if (!workspace || !workspace.members.some((member) => member.userId === user.id)) {
      return NextResponse.json(
        { success: false, error: "Workspace not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      workspace: await toWorkspaceWithFamily(workspace),
    });
  } catch (error) {
    console.error("Error fetching workspace members:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch members" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: { workspaceId: string } }
) {
  try {
    const access = await requireWorkspaceMember(params.workspaceId);
    if ("response" in access) {
      return access.response;
    }
    if (!canManageMembers(access.membership)) {
      return NextResponse.json(
        { success: false, error: "Only an admin can add members" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const userId = typeof body?.userId === "string" ? body.userId : "";
    const role = body?.role === "admin" ? "admin" : "member";
    const target = await prisma.user.findUnique({ where: { id: userId } });
    if (!target) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const pending = await prisma.invitation.findFirst({
      where: {
        workspaceId: params.workspaceId,
        email: normalizeEmail(target.email),
        status: "pending",
        expiresAt: { gt: new Date() },
      },
    });
    if (pending) {
      const accepted = await acceptInvitationForUser({ id: pending.id }, target);
      if (!accepted.ok) {
        return NextResponse.json(
          { success: false, error: accepted.error },
          { status: accepted.status }
        );
      }
    } else {
      await prisma.workspaceMember.upsert({
        where: {
          workspaceId_userId: { workspaceId: params.workspaceId, userId: target.id },
        },
        create: { workspaceId: params.workspaceId, userId: target.id, role },
        update: { role },
      });
      await ensurePersonForMember(params.workspaceId, target);
    }

    return NextResponse.json({ success: true, message: "Member added successfully" });
  } catch (error) {
    console.error("Error adding workspace member:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add member" },
      { status: 500 }
    );
  }
}
