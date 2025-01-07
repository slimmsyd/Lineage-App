// import { NextResponse } from "next/server";
// import Stripe from "stripe";
// import { db } from "../../api/lib/db";

// if (!process.env.STRIPE_SECRET_KEY) {
//     throw new Error('Missing STRIPE_SECRET_KEY environment variable');
// }

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
//     apiVersion: '2024-11-20.acacia'
// });

// // Add debugging
// console.log('Environment check:', {
//     hasStripeKey: !!process.env.STRIPE_SECRET_KEY,
//     hasBasicPlan: !!process.env.BASIC_PLAN_PRICE_ID,
//     hasProPlan: !!process.env.PRO_PLAN_PRICE_ID,
// });

// export async function POST(request: Request) {
//   try {
//     if (!process.env.NEXT_PUBLIC_APP_URL) {
//       throw new Error("NEXT_PUBLIC_APP_URL environment variable is not set");
//     }

//     const body = await request.json();
//     const { userId, email, priceId, planType } = body;

//     if (!userId || !email || !planType) {
//       return NextResponse.json(
//         { error: "Missing required parameters" },
//         { status: 400 }
//       );
//     }

//         // Add logging to debug environment variables
//         console.log('Environment Variables:', {
//           BASIC_PLAN_PRICE_ID: process.env.BASIC_PLAN_PRICE_ID,
//           PRO_PLAN_PRICE_ID: process.env.PRO_PLAN_PRICE_ID
//         });
    





//     let selectedPriceId;
//     switch (planType.toUpperCase()) {
//       case 'STANDARD':
//         selectedPriceId = process.env.BASIC_PLAN_PRICE_ID;
//         break;
//       case 'PRO':
//         selectedPriceId = process.env.PRO_PLAN_PRICE_ID;
//         break;
//       default:
//         return NextResponse.json(
//           { error: "Invalid plan type" },
//           { status: 400 }
//         );
//     }


//     console.log("selectedPriceId", selectedPriceId);
//     console.log("Calling the session....")
//     const session = await stripe.checkout.sessions.create({
//       payment_method_types: ["card"],
//       line_items: [{ price: selectedPriceId, quantity: 1 }],
//       metadata: { userId, email, planType },
//       mode: "subscription",
//       success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?success=true&session_id={CHECKOUT_SESSION_ID}&email=${email}`,
//       cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?canceled=true`,
//       customer_email: email,
//       allow_promotion_codes: false,
//     });

//     return NextResponse.json({
//       url: session.url
//     });
//   } catch (error) {
//     console.error("Error creating checkout session:", error);
//     return NextResponse.json(
//       { error: error instanceof Error ? error.message : "Failed to create checkout session" },
//       { status: 500 }
//     );
//   }
// }