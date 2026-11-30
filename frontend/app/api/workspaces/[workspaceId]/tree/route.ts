import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";
import { expandEdges } from "@/lib/relationship-graph";
import { createAvatarSignedUrl } from "@/lib/supabaseAdmin";

async function avatarUrl(path: string | null) {
  if (!path) {
    return null;
  }
  try {
    return await createAvatarSignedUrl(path);
  } catch (error) {
    console.error("Tree avatar URL failed:", error);
    return null;
  }
}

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

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: params.workspaceId,
          userId: user.id,
        },
      },
    });
    if (!membership) {
      return NextResponse.json(
        { success: false, error: "Workspace not found" },
        { status: 404 }
      );
    }

    const [people, stored] = await Promise.all([
      prisma.person.findMany({
        where: { workspaceId: params.workspaceId },
        select: {
          id: true,
          name: true,
          avatarPath: true,
          birthDate: true,
          deathDate: true,
          userId: true,
        },
      }),
      prisma.relationship.findMany({
        where: {
          workspaceId: params.workspaceId,
          isActive: true,
          status: "ACCEPTED",
          type: { in: ["PARENT", "SPOUSE"] },
        },
        select: {
          fromPersonId: true,
          toPersonId: true,
          type: true,
        },
      }),
    ]);

    let nodes = people;
    if (!people.some((person) => person.userId === user.id)) {
      const created = await prisma.person.create({
        data: {
          workspaceId: params.workspaceId,
          userId: user.id,
          name: user.name,
          avatarPath: user.avatarPath,
          birthDate: user.birthDay,
        },
        select: {
          id: true,
          name: true,
          avatarPath: true,
          birthDate: true,
          deathDate: true,
          userId: true,
        },
      });
      nodes = [...people, created];
    }

    const signed = await Promise.all(
      nodes.map(async (person) => ({
        id: person.id,
        name: person.name,
        avatar: await avatarUrl(person.avatarPath),
        birthDate: person.birthDate?.toISOString() ?? null,
        deathDate: person.deathDate?.toISOString() ?? null,
        userId: person.userId,
      }))
    );

    return NextResponse.json({
      success: true,
      nodes: signed,
      edges: expandEdges(stored),
    });
  } catch (error) {
    console.error("Error loading family tree:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load the family tree" },
      { status: 500 }
    );
  }
}
