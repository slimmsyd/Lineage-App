import { NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "../../api/lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');
    const email = searchParams.get('email');

    if (!sessionId || !email) {
      return NextResponse.json(
        { error: 'Missing session_id or email' },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    // Determine plan based on the price ID from the session
    const plan = session.metadata?.planType || 'NONE'; // Match the metadata key from webhook

    await db.user.update({
      where: { email },
      data: {
        subscriptionId: session.subscription as string,
        subscriptionStatus: 'active',
        plan: plan,
        cancelAtPeriodEnd: false,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in subscription success:', error);
    return NextResponse.json(
      { error: 'Failed to process subscription' },
      { status: 500 }
    );
  }
} 