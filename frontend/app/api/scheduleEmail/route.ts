import { NextResponse } from 'next/server';
import { db } from '@/app/api/lib/db';

export async function POST(req: Request) {
    try {
      const { proposalId, clientEmail, scheduledFor } = await req.json();
  
      console.log("proposalId", proposalId);
      console.log("clientEmail", clientEmail);
      console.log("scheduledFor", scheduledFor);
  
      // Just update the ProposalLink with scheduling info
      const updatedProposal = await db.proposalLink.update({
        where: { id: proposalId },
        data: { 
          email: clientEmail,
          scheduledAt: new Date(scheduledFor),
          isSent: false
        }
      });
  
      return NextResponse.json({ 
        success: true, 
        proposal: updatedProposal,
        message: 'Proposal scheduled successfully' 
      });
  
    } catch (error) {
      console.error('Error scheduling email:', error);
      return NextResponse.json(
        { error: 'Failed to schedule email' },
        { status: 500 }
      );
    }
  }
  

// Add this to ensure Next.js knows this is an API route
export const dynamic = 'force-dynamic'; 