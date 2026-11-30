import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";
import { canonicalWrite } from "@/lib/relationship-graph";

async function requireMember(workspaceId: string) {
  const user = await findSessionUser();
  if (!user) {
    return { response: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }) };
  }
  const membership = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: user.id } },
  });
  if (!membership) {
    return { response: NextResponse.json({ success: false, error: "Workspace not found" }, { status: 404 }) };
  }
  return { user };
}

async function peopleInWorkspace(workspaceId: string, personIds: string[]) {
  const people = await prisma.person.findMany({
    where: { workspaceId, id: { in: personIds } },
    select: { id: true },
  });
  return new Set(people.map((person) => person.id));
}

async function saveParent(workspaceId: string, parentId: string, childId: string) {
  return prisma.relationship.upsert({
    where: {
      workspaceId_fromPersonId_toPersonId_type: {
        workspaceId,
        fromPersonId: parentId,
        toPersonId: childId,
        type: "PARENT",
      },
    },
    create: {
      workspaceId,
      fromPersonId: parentId,
      toPersonId: childId,
      type: "PARENT",
      status: "ACCEPTED",
      isActive: true,
    },
    update: { isActive: true, status: "ACCEPTED" },
  });
}

async function saveSpouse(workspaceId: string, fromPersonId: string, toPersonId: string) {
  return prisma.relationship.upsert({
    where: {
      workspaceId_fromPersonId_toPersonId_type: {
        workspaceId,
        fromPersonId,
        toPersonId,
        type: "SPOUSE",
      },
    },
    create: {
      workspaceId,
      fromPersonId,
      toPersonId,
      type: "SPOUSE",
      status: "ACCEPTED",
      isActive: true,
    },
    update: { isActive: true, status: "ACCEPTED" },
  });
}

async function linkSibling(workspaceId: string, fromPersonId: string, toPersonId: string) {
  const parents = await prisma.relationship.findMany({
    where: {
      workspaceId,
      toPersonId: fromPersonId,
      type: "PARENT",
      isActive: true,
    },
    select: { fromPersonId: true },
  });
  if (parents.length === 0) {
    return null;
  }
  const saved = [];
  for (const parent of parents) {
    saved.push(await saveParent(workspaceId, parent.fromPersonId, toPersonId));
  }
  return saved;
}

function storedEdge(row: { id: string; fromPersonId: string; toPersonId: string; type: string }) {
  return {
    id: row.id,
    fromId: row.fromPersonId,
    toId: row.toPersonId,
    type: row.type,
  };
}

export async function GET(
  _request: Request,
  { params }: { params: { workspaceId: string } }
) {
  const access = await requireMember(params.workspaceId);
  if ("response" in access) {
    return access.response;
  }

  const rows = await prisma.relationship.findMany({
    where: {
      workspaceId: params.workspaceId,
      isActive: true,
      type: { in: ["PARENT", "SPOUSE"] },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    success: true,
    edges: rows.map(storedEdge),
  });
}

export async function POST(request: Request, { params }: { params: { workspaceId: string } }) {
  try {
    const access = await requireMember(params.workspaceId);
    if ("response" in access) {
      return access.response;
    }

    const body = await request.json();
    const fromPersonId = typeof body?.fromPersonId === "string" ? body.fromPersonId : "";
    const toPersonId = typeof body?.toPersonId === "string" ? body.toPersonId : "";
    const type = typeof body?.type === "string" ? body.type : "";
    const write = canonicalWrite(fromPersonId, toPersonId, type);
    if (!write) {
      return NextResponse.json(
        {
          success: false,
          error: "Use a parent, child, spouse, or sibling link. Other kinship names are not stored.",
        },
        { status: 400 }
      );
    }

    const known = await peopleInWorkspace(params.workspaceId, [fromPersonId, toPersonId]);
    if (!known.has(fromPersonId) || !known.has(toPersonId)) {
      return NextResponse.json(
        { success: false, error: "Both people must belong to this workspace" },
        { status: 400 }
      );
    }

    if (write.kind === "SIBLING") {
      const saved = await linkSibling(params.workspaceId, write.fromPersonId, write.toPersonId);
      if (!saved) {
        return NextResponse.json(
          {
            success: false,
            error: "Add a parent before linking a sibling. Sibling links are derived from a shared parent.",
          },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, edges: saved.map(storedEdge) });
    }

    const row = write.kind === "PARENT"
      ? await saveParent(params.workspaceId, write.parentId, write.childId)
      : await saveSpouse(params.workspaceId, write.fromPersonId, write.toPersonId);

    return NextResponse.json({ success: true, edge: storedEdge(row) });
  } catch (error) {
    console.error("Error creating relationship:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create the relationship" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: { params: { workspaceId: string } }) {
  try {
    const access = await requireMember(params.workspaceId);
    if ("response" in access) {
      return access.response;
    }

    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id : "";
    const type = typeof body?.type === "string" ? body.type : "";
    if (!id || !type) {
      return NextResponse.json(
        { success: false, error: "id and type are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.relationship.findFirst({
      where: { id, workspaceId: params.workspaceId, type: { in: ["PARENT", "SPOUSE"] } },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Relationship not found" },
        { status: 404 }
      );
    }

    const write = canonicalWrite(existing.fromPersonId, existing.toPersonId, type);
    if (!write || write.kind === "SIBLING") {
      return NextResponse.json(
        {
          success: false,
          error: "Update a stored edge to parent, child, or spouse. Sibling links are derived.",
        },
        { status: 400 }
      );
    }

    await prisma.relationship.delete({ where: { id: existing.id } });
    const row = write.kind === "PARENT"
      ? await saveParent(params.workspaceId, write.parentId, write.childId)
      : await saveSpouse(params.workspaceId, write.fromPersonId, write.toPersonId);

    return NextResponse.json({ success: true, edge: storedEdge(row) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "That relationship already exists" },
        { status: 400 }
      );
    }
    console.error("Error updating relationship:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update the relationship" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: { params: { workspaceId: string } }) {
  try {
    const access = await requireMember(params.workspaceId);
    if ("response" in access) {
      return access.response;
    }

    const body = await request.json().catch(() => ({}));
    const id = typeof body?.id === "string" ? body.id : "";
    if (id) {
      const deleted = await prisma.relationship.deleteMany({
        where: {
          id,
          workspaceId: params.workspaceId,
          type: { in: ["PARENT", "SPOUSE"] },
        },
      });
      if (deleted.count === 0) {
        return NextResponse.json(
          { success: false, error: "Relationship not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true });
    }

    const fromPersonId = typeof body?.fromPersonId === "string" ? body.fromPersonId : "";
    const toPersonId = typeof body?.toPersonId === "string" ? body.toPersonId : "";
    const type = typeof body?.type === "string" ? body.type : "";
    const write = canonicalWrite(fromPersonId, toPersonId, type);
    if (!write || write.kind === "SIBLING") {
      return NextResponse.json(
        {
          success: false,
          error: "Remove a stored parent or spouse edge. Sibling links are derived from a shared parent.",
        },
        { status: 400 }
      );
    }

    const where = write.kind === "PARENT"
      ? {
          workspaceId: params.workspaceId,
          fromPersonId: write.parentId,
          toPersonId: write.childId,
          type: "PARENT" as const,
        }
      : {
          workspaceId: params.workspaceId,
          fromPersonId: write.fromPersonId,
          toPersonId: write.toPersonId,
          type: "SPOUSE" as const,
        };

    const deleted = await prisma.relationship.deleteMany({ where });
    if (deleted.count === 0) {
      return NextResponse.json(
        { success: false, error: "Relationship not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting relationship:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete the relationship" },
      { status: 500 }
    );
  }
}
