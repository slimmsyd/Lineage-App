import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/invitations";

export const dynamic = "force-dynamic";

const recentByIp = new Map<string, number[]>();

function cleanText(value: unknown, max: number) {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max || /[\u0000-\u001F]/.test(trimmed)) {
    return undefined;
  }
  return trimmed;
}

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "local";
}

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (recentByIp.get(key) ?? []).filter((stamp) => now - stamp < 60 * 60 * 1000);
  if (recent.length >= 5) {
    recentByIp.set(key, recent);
    return true;
  }
  recent.push(now);
  recentByIp.set(key, recent);
  return false;
}

export async function POST(request: Request) {
  try {
    if (isRateLimited(clientKey(request))) {
      return NextResponse.json(
        { success: false, message: "Too many signups from this network. Try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    if (body?.website || body?.company) {
      return NextResponse.json({ success: false, message: "Unable to accept this signup" }, { status: 400 });
    }

    const email = typeof body?.email === "string" ? normalizeEmail(body.email) : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json(
        { success: false, message: "Invalid email format" },
        { status: 400 }
      );
    }

    const name = cleanText(body?.name, 80);
    const phoneNumber = cleanText(body?.phoneNumber, 30);
    const location = cleanText(body?.location, 120);
    const gender = cleanText(body?.gender, 32);
    const age = cleanText(body?.age, 16);
    if ([name, phoneNumber, location, gender, age].some((value) => value === undefined)) {
      return NextResponse.json(
        { success: false, message: "One of the signup fields is invalid" },
        { status: 400 }
      );
    }

    const existing = await prisma.betaSignup.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({
        success: true,
        alreadyRegistered: true,
        message: "Email already registered for beta",
      });
    }

    try {
      await prisma.betaSignup.create({
        data: { email, name, phoneNumber, location, gender, age },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return NextResponse.json({
          success: true,
          alreadyRegistered: true,
          message: "Email already registered for beta",
        });
      }
      throw error;
    }
    return NextResponse.json(
      { success: true, message: "Successfully registered for beta!" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Beta signup error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to subscribe to newsletter" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const email = new URL(request.url).searchParams.get("email");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { success: false, message: "Email parameter is required" },
      { status: 400 }
    );
  }

  const subscription = await prisma.betaSignup.findUnique({
    where: { email: normalizeEmail(email) },
  });
  return NextResponse.json({ success: true, data: subscription });
}
