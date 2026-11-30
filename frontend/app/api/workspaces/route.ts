import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  findOrCreateSessionUser,
  findSessionUser,
  optionalChainValue,
  toWorkspaceRecord,
  workspaceInclude,
} from "@/lib/familyWorkspace";

export async function GET() {
  try {
    const user = await findSessionUser();
    if (!user) {
      return NextResponse.json({ success: true, workspaces: [] });
    }

    const memberships = await prisma.workspaceMember.findMany({
      where: { userId: user.id },
      include: { workspace: { include: workspaceInclude } },
      orderBy: { joinedAt: "asc" },
    });

    return NextResponse.json({
      success: true,
      workspaces: memberships.map((membership) => ({
        workspaceId: toWorkspaceRecord(membership.workspace),
        role: membership.role,
      })),
    });
  } catch (error) {
    console.error("Error listing workspaces:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch workspaces" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await findOrCreateSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json(
        { success: false, error: "Workspace name is required" },
        { status: 400 }
      );
    }

    const existing = await prisma.workspaceMember.findFirst({
      where: { userId: user.id },
    });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "Users are limited to one workspace at this time",
        },
        { status: 400 }
      );
    }

    const workspace = await prisma.workspace.create({
      data: {
        name,
        creatorId: user.id,
        chainEntityId: optionalChainValue(body?.entityId),
        chainEntityName: optionalChainValue(body?.entityName),
        chainMetadataTxId: optionalChainValue(body?.metadataTxId),
        members: {
          create: {
            userId: user.id,
            role: "admin",
          },
        },
      },
      include: workspaceInclude,
    });

    return NextResponse.json({
      success: true,
      workspace: toWorkspaceRecord(workspace),
    });
  } catch (error) {
    console.error("Error creating workspace:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create workspace" },
      { status: 500 }
    );
  }
}
