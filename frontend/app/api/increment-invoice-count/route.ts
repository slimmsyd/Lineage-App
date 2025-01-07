
import { NextResponse } from 'next/server';
import { db } from '@/app/api/lib/db';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();


    console.log("Logging the emial that is coming in", email)

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Find user and increment their invoicesSent count
    const user = await db.user.update({
      where: { email },
      data: {
        invoicesSent: {
          increment: 1
        }
      },
      select: {
        invoicesSent: true,
        subscriptionStatus: true
      }
    });


    // Check if user has reached their limit
    const monthlyLimit = 100; // You might want to make this dynamic based on subscription tier
    const hasReachedLimit = (user.invoicesSent || 0) >= monthlyLimit;

    console.log("Logging the user that is coming in", user)


    return NextResponse.json({
      success: true,
      invoicesSent: user.invoicesSent,
      hasReachedLimit,
      remainingInvoices: Math.max(0, monthlyLimit - (user.invoicesSent || 0))
    });

  } catch (error) {
    console.error('Error incrementing invoice count:', error);
    return NextResponse.json(
      { error: 'Failed to increment invoice count' },
      { status: 500 }
    );
  }
} 