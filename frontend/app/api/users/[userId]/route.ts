import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  accountUpdateFromBody,
  accountUserForClient,
  accountUserInclude,
  syncLinkedPeople,
} from "@/lib/account-user";

export async function GET(
  _request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: params.userId },
      include: accountUserInclude,
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: await accountUserForClient(user),
    });
  } catch (error) {
    console.error("Error fetching user:", error);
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
  { params }: { params: { userId: string } }
) {
  try {
    const body = await request.json();
    const data = accountUpdateFromBody(body);
    const hasUpdates = Object.keys(data).length > 0;

    const user = hasUpdates
      ? await prisma.user.update({
          where: { id: params.userId },
          data,
          include: accountUserInclude,
        })
      : await prisma.user.findUnique({
          where: { id: params.userId },
          include: accountUserInclude,
        });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    if (hasUpdates) {
      await syncLinkedPeople(user);
    }

    return NextResponse.json({
      success: true,
      user: await accountUserForClient(user),
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "That email is already in use" },
        { status: 400 }
      );
    }

    console.error("Error updating user:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Server Error",
      },
      { status: 500 }
    );
  }
}
