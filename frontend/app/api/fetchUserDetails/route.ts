import { NextResponse } from 'next/server';
import { db } from '@/app/api/lib/db';
import { z } from 'zod';


export const dynamic = 'force-dynamic';


export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const email = searchParams.get('email');

    // console.log("Logging Email", email);

    if ( !email) {
        return NextResponse.json({ error: 'Missing email' }, { status: 400 });
    }

    try {
        const user = await db.user.findFirst({
            where: {
                OR: [
                    ...(userId ? [{ id: userId }] : []),
                    ...(email ? [{ email: email }] : [])
                ]
            },
            select: {
                id: true,
                email: true,
                name: true,
                image: true,
                username: true,
                createdAt: true,
                birthday: true,
                // proposalLinks: true,
                stripeKey: true, 
                invoicesSent: true,
                paymentIntentId: true,
                subscriptionId: true,
                subscriptionStatus: true,
                cancelAtPeriodEnd: true,
                subscriptionEndDate: true,
                plan: true
            }
        });

        if (!user) {
            return NextResponse.json({ 
                exists: false,
                message: 'No account found' 
            }, { status: 200 });
        }

        return NextResponse.json({
            exists: true,
            user
        });
    } catch (error) {
        console.error('Error fetching user details:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}