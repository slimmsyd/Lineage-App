import { NextResponse } from 'next/server';
import { db } from '@/app/api/lib/db';
import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in environment variables');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-11-20.acacia',
});

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Find user and their subscription
    const user = await db.user.findUnique({
      where: { email },
      select: {
        subscriptionId: true,
        id: true,
        subscriptionStatus: true,
        subscriptionEndDate: true,
      },
    });

    if (!user?.subscriptionId) {
      return NextResponse.json({ error: 'No subscription found' }, { status: 400 });
    }

    if (user.subscriptionStatus === 'downgrading') {
      // Just remove the downgrading status, keep the PRO plan
      await db.user.update({
        where: { id: user.id },
        data: {
          subscriptionStatus: 'active',
          subscriptionEndDate: null,
        },
      });
      
      return NextResponse.json({ success: true });
    }

    // Resume the subscription in Stripe
    const subscription = await stripe.subscriptions.update(user.subscriptionId, {
      cancel_at_period_end: false,
    });

    // Update user's subscription status in database
    await db.user.update({
      where: { id: user.id },
      data: {
        subscriptionStatus: 'active',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Subscription resumed successfully',
      status: subscription.status,
    });
  } catch (error) {
    console.error('Error resuming subscription:', error);
    return NextResponse.json(
      { error: 'Failed to resume subscription' },
      { status: 500 }
    );
  }
} 