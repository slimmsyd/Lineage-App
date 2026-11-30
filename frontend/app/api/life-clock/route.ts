import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findSessionUser } from "@/lib/familyWorkspace";
import { normalizeEmail } from "@/lib/invitations";

export async function POST(req: Request) {
  try {
    const user = await findSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const email = typeof body?.email === "string" ? normalizeEmail(body.email) : "";
    if (email && email !== normalizeEmail(user.email)) {
      return NextResponse.json(
        { success: false, error: "You can only save your own life clock" },
        { status: 403 }
      );
    }

    const birthDate = new Date(body?.birthDate);
    const totalDays = Number(body?.timeRemaining?.totalDays);
    const percentageComplete = Number(body?.percentageComplete);
    if (Number.isNaN(birthDate.getTime()) || !Number.isFinite(totalDays) || !Number.isFinite(percentageComplete)) {
      return NextResponse.json(
        { success: false, error: "Birth date and calculation numbers are required" },
        { status: 400 }
      );
    }
    if (percentageComplete < 0 || percentageComplete > 100 || totalDays < 0 || totalDays > 40000) {
      return NextResponse.json(
        { success: false, error: "Life clock numbers are out of range" },
        { status: 400 }
      );
    }

    const lifeClock = await prisma.lifeClock.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        birthDate,
        calculatedAt: new Date(),
        totalDays: Math.round(totalDays),
        totalMonths: Math.floor(totalDays / 30),
        percentageComplete,
        emailFrequency: "daily",
        motivationalEmails: true,
      },
      update: {
        birthDate,
        calculatedAt: new Date(),
        totalDays: Math.round(totalDays),
        totalMonths: Math.floor(totalDays / 30),
        percentageComplete,
      },
    });
    await prisma.user.update({
      where: { id: user.id },
      data: { birthDay: birthDate },
    });

    return NextResponse.json({
      success: true,
      message: "Life clock data saved successfully",
      user: {
        email: user.email,
        birthDay: birthDate,
        lifeClock: {
          initialCalculation: {
            calculatedAt: lifeClock.calculatedAt,
            totalDays: lifeClock.totalDays,
            totalMonths: lifeClock.totalMonths,
            percentageComplete: lifeClock.percentageComplete,
          },
          emailFrequency: lifeClock.emailFrequency,
          motivationalEmails: lifeClock.motivationalEmails,
        },
      },
    });
  } catch (error) {
    console.error("Error saving life clock data:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save life clock data" },
      { status: 500 }
    );
  }
}
