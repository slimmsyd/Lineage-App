import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/invitations";

const TYPES = new Set(["BUG", "FEATURE_REQUEST", "IMPROVEMENT"]);
const PRIORITIES = new Set(["LOW", "MEDIUM", "HIGH"]);

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await req.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() : "";
    const type = typeof body?.type === "string" ? body.type : "";
    const priority = typeof body?.priority === "string" ? body.priority : "MEDIUM";

    if (!title || !description || !type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (title.length > 120 || description.length > 4000) {
      return NextResponse.json({ error: "Title or description is too long" }, { status: 400 });
    }
    if (!TYPES.has(type) || !PRIORITIES.has(priority)) {
      return NextResponse.json({ error: "Unsupported ticket type or priority" }, { status: 400 });
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        title,
        description,
        type: type as "BUG" | "FEATURE_REQUEST" | "IMPROVEMENT",
        priority: priority as "LOW" | "MEDIUM" | "HIGH",
        submittedBy: normalizeEmail(session.user.email),
        submitterName: session.user.name?.trim() || "Anonymous",
        status: "OPEN",
      },
    });

    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    console.error("Support ticket creation error:", error);
    return NextResponse.json({ error: "Failed to create support ticket" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const tickets = await prisma.supportTicket.findMany({
      where: { submittedBy: normalizeEmail(session.user.email) },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(tickets);
  } catch (error) {
    console.error("Support ticket fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch support tickets" }, { status: 500 });
  }
}
