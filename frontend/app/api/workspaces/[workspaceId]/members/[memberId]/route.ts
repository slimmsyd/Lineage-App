import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { adminCount, canManageMembers, requireWorkspaceMember } from "@/lib/workspace-access";

async function targetMember(workspaceId: string, memberId: string) {
  return prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      OR: [{ id: memberId }, { userId: memberId }],
    },
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: { workspaceId: string; memberId: string } }
) {
  try {
    const access = await requireWorkspaceMember(params.workspaceId);
    if ("response" in access) {
      return access.response;
    }
    if (!canManageMembers(access.membership)) {
      return NextResponse.json(
        { success: false, error: "Only an admin can change roles" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const role = body?.role === "admin" || body?.role === "member" ? body.role : "";
    if (!role) {
      return NextResponse.json(
        { success: false, error: "Role must be admin or member" },
        { status: 400 }
      );
    }

    const member = await targetMember(params.workspaceId, params.memberId);
    if (!member) {
      return NextResponse.json(
        { success: false, error: "Member not found" },
        { status: 404 }
      );
    }
    if (member.userId === access.membership.workspace.creatorId && role !== "admin") {
      return NextResponse.json(
        { success: false, error: "The workspace creator stays an admin" },
        { status: 400 }
      );
    }
    if (member.role === "admin" && role === "member") {
      const admins = await adminCount(params.workspaceId);
      if (admins <= 1) {
        return NextResponse.json(
          { success: false, error: "The workspace needs at least one admin" },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.workspaceMember.update({
      where: { id: member.id },
      data: { role },
    });
    return NextResponse.json({ success: true, member: { id: updated.id, userId: updated.userId, role: updated.role } });
  } catch (error) {
    console.error("Error changing member role:", error);
    return NextResponse.json(
      { success: false, error: "Failed to change role" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { workspaceId: string; memberId: string } }
) {
  try {
    const access = await requireWorkspaceMember(params.workspaceId);
    if ("response" in access) {
      return access.response;
    }
    if (!canManageMembers(access.membership)) {
      return NextResponse.json(
        { success: false, error: "Only an admin can remove members" },
        { status: 403 }
      );
    }

    const member = await targetMember(params.workspaceId, params.memberId);
    if (!member) {
      return NextResponse.json(
        { success: false, error: "Member not found" },
        { status: 404 }
      );
    }
    if (member.userId === access.user.id) {
      return NextResponse.json(
        { success: false, error: "Use leave to remove yourself" },
        { status: 400 }
      );
    }
    if (member.userId === access.membership.workspace.creatorId) {
      return NextResponse.json(
        { success: false, error: "The workspace creator cannot be removed" },
        { status: 400 }
      );
    }
    if (member.role === "admin") {
      const admins = await adminCount(params.workspaceId);
      if (admins <= 1) {
        return NextResponse.json(
          { success: false, error: "The workspace needs at least one admin" },
          { status: 400 }
        );
      }
    }

    await prisma.$transaction([
      prisma.workspaceMember.delete({ where: { id: member.id } }),
      prisma.user.updateMany({
        where: { id: member.userId, primaryWorkspaceId: params.workspaceId },
        data: { primaryWorkspaceId: null },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error removing member:", error);
    return NextResponse.json(
      { success: false, error: "Failed to remove member" },
      { status: 500 }
    );
  }
}
