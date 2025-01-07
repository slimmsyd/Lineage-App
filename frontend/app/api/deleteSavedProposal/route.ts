import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/app/api/lib/db';

export async function DELETE(request: NextRequest) {
  try {
    const linkId = request.nextUrl.searchParams.get('id');

    if (!linkId) {
      return NextResponse.json({ error: 'Proposal ID is required' }, { status: 400 });
    }

    // First, get the proposal to find the associated user
    const proposal = await db.proposalLink.findUnique({
      where: { id: linkId },
      include: {
        user: true // Include the user relation
      }
    });

    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
    }

    // Start a transaction to ensure both operations succeed or fail together
    await db.$transaction([
      // Delete the proposal
      db.proposalLink.delete({
        where: { id: linkId }
      }),
      
      // Decrement the user's invoicesSent count if it's greater than 0
      db.user.update({
        where: { id: proposal.userId },
        data: {
          invoicesSent: {
            decrement: 1
          }
        }
      })
    ]);

    return NextResponse.json(
      { 
        message: 'Proposal deleted successfully and invoice count decremented',
        updatedInvoiceCount: Math.max(0, (proposal.user.invoicesSent || 0) - 1)
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error deleting proposal:', error);
    return NextResponse.json(
      { error: 'Failed to delete proposal' },
      { status: 500 }
    );
  }
}
