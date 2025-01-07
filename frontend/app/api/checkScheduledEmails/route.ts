import { NextResponse } from 'next/server';
import { db } from '@/app/api/lib/db';
import { sendEmails } from '@/lib/email/sendEmails';

export async function POST(req: Request) {
  try {
    const scheduledEmails = await db.scheduledEmail.findMany({
      where: {
        sent: false,
        scheduledFor: {
          lte: new Date(),
        },
      },
      include: {
        proposal: {
          select: {
            name: true,
            link_id: true,
          }
        }
      }
    });

    const results = await Promise.all(
      scheduledEmails.map(async (email) => {
        try {
          // Get the proposal link details
          const proposalLink = await db.proposalLink.findUnique({
            where: { id: email.proposal.link_id },
            select: {
              url: true,
              user: true
            }
          });

          if (!proposalLink) throw new Error('Proposal link not found');

          // Send the email
          await sendEmails({
            clientEmail: email.clientEmail,
            generatedLink: proposalLink.url,
            userDetails: proposalLink.user,
            parsedData: { suggestedName: email.proposal.name },
          });

          // Mark email as sent
          await db.scheduledEmail.update({
            where: { id: email.id },
            data: { sent: true },
          });

          return { success: true, emailId: email.id };
        } catch (error) {
          console.error(`Failed to send scheduled email ${email.id}:`, error);
          return { success: false, emailId: email.id, error };
        }
      })
    );

    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error('Error processing scheduled emails:', error);
    return NextResponse.json(
      { error: 'Failed to process scheduled emails' },
      { status: 500 }
    );
  }
} 