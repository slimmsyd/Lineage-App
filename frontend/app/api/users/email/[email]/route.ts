import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  accountUpdateFromBody,
  accountUserForClient,
  accountUserInclude,
  syncLinkedPeople,
} from "@/lib/account-user";
import { createAvatarSignedUrl } from "@/lib/supabaseAdmin";

async function portrait(path: string | null | undefined, fallback: string | null | undefined) {
  if (!path) {
    return fallback ?? null;
  }
  try {
    return await createAvatarSignedUrl(path);
  } catch (error) {
    console.error("Relative avatar URL failed:", error);
    return fallback ?? null;
  }
}

async function familyConnectionsFor(userId: string) {
  const people = await prisma.person.findMany({
    where: { userId },
    include: {
      relationshipsFrom: {
        where: { isActive: true },
        include: { toPerson: { include: { user: true } } },
      },
      relationshipsTo: {
        where: { isActive: true },
        include: { fromPerson: { include: { user: true } } },
      },
    },
  });

  const links = [];
  for (const person of people) {
    for (const edge of person.relationshipsFrom) {
      const other = edge.toPerson;
      links.push({
        relatedUserId: other.user
          ? {
              id: other.user.id,
              name: other.user.name,
              email: other.user.email,
              profileImage: await portrait(other.avatarPath, other.user.profileImage),
            }
          : {
              id: other.id,
              name: other.name,
              email: null,
              profileImage: await portrait(other.avatarPath, null),
            },
        relationship: edge.type.toLowerCase(),
        confirmed: edge.status === "ACCEPTED",
      });
    }
    for (const edge of person.relationshipsTo) {
      const other = edge.fromPerson;
      links.push({
        relatedUserId: other.user
          ? {
              id: other.user.id,
              name: other.user.name,
              email: other.user.email,
              profileImage: await portrait(other.avatarPath, other.user.profileImage),
            }
          : {
              id: other.id,
              name: other.name,
              email: null,
              profileImage: await portrait(other.avatarPath, null),
            },
        relationship: edge.type.toLowerCase(),
        confirmed: edge.status === "ACCEPTED",
      });
    }
  }
  return links;
}

async function profilePayload(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: accountUserInclude,
  });
  if (!user) {
    return null;
  }
  return {
    ...(await accountUserForClient(user)),
    familyConnections: await familyConnectionsFor(user.id),
    primaryWallet: null,
    secondaryWallet: null,
  };
}

export async function GET(
  _request: Request,
  { params }: { params: { email: string } }
) {
  try {
    const email = decodeURIComponent(params.email);
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: await profilePayload(user.id),
    });
  } catch (error) {
    console.error("Error fetching user by email:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Server Error",
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { email: string } }
) {
  try {
    const email = decodeURIComponent(params.email);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const data = accountUpdateFromBody(body);
    const user = Object.keys(data).length
      ? await prisma.user.update({
          where: { id: existing.id },
          data,
          include: accountUserInclude,
        })
      : await prisma.user.findUnique({
          where: { id: existing.id },
          include: accountUserInclude,
        });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    await syncLinkedPeople(user);

    return NextResponse.json({
      success: true,
      user: await profilePayload(user.id),
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "That email is already in use" },
        { status: 400 }
      );
    }
    console.error("Error updating user by email:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Server Error",
      },
      { status: 500 }
    );
  }
}
