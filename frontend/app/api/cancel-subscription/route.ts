// import { NextResponse } from 'next/server';
// import { db } from '@/app/api/lib/db';
// import Stripe from 'stripe';

// if (!process.env.STRIPE_SECRET_KEY) {
//   throw new Error('STRIPE_SECRET_KEY is not set in environment variables');
// }

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
//   apiVersion: '2024-11-20.acacia',
// });

// export async function POST(request: Request) {
//   try {
//     const { email } = await request.json();

//     if (!email) {
//       return NextResponse.json({ error: 'Email is required' }, { status: 400 });
//     }

//     // Find user and their subscription
//     const user = await db.user.findUnique({
//       where: { email },
//       select: {
//         subscriptionId: true,
//         id: true,
//       },
//     });


//     if (!user?.subscriptionId) {
//       return NextResponse.json({ error: 'No active subscription found' }, { status: 400 });
//     }

//     // Cancel the subscription in Stripe
//     const subscription = await stripe.subscriptions.update(user.subscriptionId, {
//       cancel_at_period_end: true,
//     });

//     // Update user's subscription status in database
//     await db.user.update({
//       where: { id: user.id },
//       data: {
//         subscriptionStatus: 'canceling',
//         cancelAtPeriodEnd: true,
//         subscriptionEndDate: new Date(subscription.current_period_end * 1000),
//       },
//     });

//     return NextResponse.json({
//       success: true,
//       message: 'Subscription will be cancelled at the end of the billing period',
//       status: subscription.status,
//       endDate: new Date(subscription.current_period_end * 1000),
//     });
//   } catch (error) {
//     console.error('Error cancelling subscription:', error);
//     return NextResponse.json(
//       { error: 'Failed to cancel subscription' },
//       { status: 500 }
//     );
//   }
// } 