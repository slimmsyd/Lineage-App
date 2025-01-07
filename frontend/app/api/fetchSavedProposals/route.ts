import { NextResponse } from "next/server";
import { db } from "@/app/api/lib/db";


export async function GET(request: Request) {
    try {
        // Fetch all records from SavedProspal table
        const savedProposals = await db.proposalLink.findMany({
            select: {
                url: true,
                title: true,
                email: true,
                scheduledAt: true,
                createdAt: true,
                id: true
            }
        });


        console.log("Saved proposals:", savedProposals);

        return NextResponse.json(savedProposals, { status: 200 });
        
    } catch (error) {
        console.error("Detailed error:", error);
        return NextResponse.json(
            { error: "Failed to fetch saved proposals" },
            { status: 500 }
        );
    }
}
