import { NextResponse } from "next/server";
import { db } from "@/app/api/lib/db";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";



export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, title, scheduledAt, url, userId, email } = body;

    console.log("Received request body:", body);
    console.log("Parsed values:", {
      name,
      title,
      scheduledAt,
      url,
      userId,
      email
    });

    // First, create or find the ProspalLink
    console.log("Attempting to create ProspalLink with:", {
      url,
      userId,
    });

    const proposalLink = await db.proposalLink.create({
      data: {
        url: url,
        userId: userId,
        title: title,
        name: name,
        email: email || null,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      }
    });

    console.log("Successfully created ProposalLink:", proposalLink);

    console.log("Attempting to create proposal_links with:", {
      user_id: userId,
      title,
      url,
      email,
      scheduled_at: scheduledAt ? new Date(scheduledAt) : null,
      is_sent: false
    });

    const savedProposal = await db.proposal_links.create({
      data: {
        user_id: userId,
        title: title,
        url: url,
        email: email || null,
        // scheduled_at: scheduledAt ? new Date(scheduledAt) : null,
        is_sent: false
      }
    });

    console.log("Successfully created proposal_links:", savedProposal);
    return NextResponse.json(savedProposal);

  } catch (error) {
    console.error('Error details:', error);
    if (error instanceof PrismaClientKnownRequestError) {
      console.error('Prisma Error Code:', error.code);
      console.error('Prisma Error Message:', error.message);
      console.error('Prisma Error Meta:', error.meta);
    }
    return new NextResponse(`Error: ${error}`, { status: 500 });
  }
}

// Helper function to validate UUID
function isValidUUID(uuid: string) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}
