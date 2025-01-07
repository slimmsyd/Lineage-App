import { NextResponse } from 'next/server';
import { db } from '@/app/api/lib/db';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const userSchema = z.object({
    stripe_key: z.string(),
    userEmail: z.string().email(),
});

export async function POST(request: Request) {


 
    try { 
        const body = await request.json();  
        const { stripe_key, userEmail } = userSchema.parse(body);
        console.log("Logging the body", body);


        // Get the user's session token from theclea request headers
        // const authHeader = request.headers.get('authorization');
        // if (!authHeader) {
        //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        // }

        // const userId = authHeader.split(' ')[1]; // Assuming token format: "Bearer userId"

        // Update the user's stripe key in the database using email
        await db.user.update({
            where: {
                email: userEmail
            },
            data: {
                stripeKey: stripe_key
            }
        });

        return NextResponse.json({ success: true, message: 'Stripe key updated successfully' });


    } catch (error) {
        console.error('Error updating stripe key:', error);
        return NextResponse.json({ success: false, message: 'Failed to update stripe key' }, { status: 500 });
    }







}