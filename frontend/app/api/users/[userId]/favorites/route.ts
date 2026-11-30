import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";
import { requireWorkspaceMember } from "@/lib/workspace-access";

async function favoriteIds(userId: string) {
  const rows = await prisma.favorite.findMany({
    where: { userId },
    select: { memoryId: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => row.memoryId);
}

export async function GET(
  _request: Request,
  { params }: { params: { userId: string } }
) {
  const user = await findSessionUser();
  if (!user || user.id !== params.userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const favorites = await favoriteIds(user.id);
  return NextResponse.json({ success: true, favorites });
}

export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const user = await findSessionUser();
    if (!user || user.id !== params.userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const memoryId = typeof body?.memoryId === "string"
      ? body.memoryId
      : typeof body?.mediaId === "string"
        ? body.mediaId
        : "";
    if (!memoryId) {
      return NextResponse.json({ success: false, error: "memoryId is required" }, { status: 400 });
    }

    const memory = await prisma.memory.findUnique({ where: { id: memoryId } });
    if (!memory?.workspaceId) {
      return NextResponse.json({ success: false, error: "Memory not found" }, { status: 404 });
    }
    const access = await requireWorkspaceMember(memory.workspaceId);
    if ("response" in access || access.user.id !== user.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.favorite.findUnique({
      where: { userId_memoryId: { userId: user.id, memoryId } },
    });
    let favorited = false;
    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
    } else {
      try {
        await prisma.favorite.create({ data: { userId: user.id, memoryId } });
        favorited = true;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
          await prisma.favorite.deleteMany({ where: { userId: user.id, memoryId } });
        } else {
          throw error;
        }
      }
    }

    const favorites = await favoriteIds(user.id);
    return NextResponse.json({
      success: true,
      favorited,
      favorites,
      after: favorites,
      message: favorited ? "Added to favorites" : "Removed from favorites",
    });
  } catch (error) {
    console.error("Error toggling favorite:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update favorite" },
      { status: 500 }
    );
  }
}
