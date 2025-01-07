import { NextResponse } from 'next/server';
import { db } from '@/app/api/lib/db';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20.acacia',
});

export async function POST(request: Request) {
  const payload = await request.text();
  const sig = request.headers.get('stripe-signature')!;

  try {
    const event = stripe.webhooks.constructEvent(
      payload,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    if (event.type === 'customer.subscription.deleted' || 
        event.type === 'customer.subscription.updated') {
      const subscription = event.data.object as Stripe.Subscription;
      
      // Find user by subscription ID
      const user = await db.user.findFirst({
        where: { subscriptionId: subscription.id }
      });

      if (user) {
        if (subscription.status === 'canceled') {
          await db.user.update({
            where: { id: user.id },
            data: {
              subscriptionStatus: 'canceled',
              cancelAtPeriodEnd: false,
              subscriptionEndDate: new Date(subscription.current_period_end * 1000),
            },
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 400 }
    );
  }
} 