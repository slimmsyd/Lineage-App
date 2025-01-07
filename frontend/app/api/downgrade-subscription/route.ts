import { NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "../lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Get user and subscription details from database
    const user = await db.user.findUnique({
      where: { email },
      select: {
        subscriptionId: true,
        id: true,
      },
    });

    if (!user?.subscriptionId) {
      return NextResponse.json(
        { error: "No active subscription found" },
        { status: 400 }
      );
    }

    // Update the subscription in Stripe to the STANDARD plan price
    const subscription = await stripe.subscriptions.retrieve(user.subscriptionId);
    
    await stripe.subscriptions.update(user.subscriptionId, {
      items: [{
        id: subscription.items.data[0].id,
        price: process.env.BASIC_PLAN_PRICE_ID,
      }],
      proration_behavior: 'always_invoice',
    });

    // Update the user's status to downgrading (but keep plan as PRO)
    await db.user.update({
      where: { id: user.id },
      data: {
        subscriptionStatus: 'downgrading',
        subscriptionEndDate: new Date(subscription.current_period_end * 1000),
      },
    });

    return NextResponse.json({ 
      success: true,
      endDate: new Date(subscription.current_period_end * 1000)
    });
  } catch (error) {
    console.error("Error downgrading subscription:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to downgrade subscription" },
      { status: 500 }
    );
  }
} 