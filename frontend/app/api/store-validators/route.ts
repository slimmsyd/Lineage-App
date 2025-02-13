import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { requestId, validators } = await req.json();

    // Store each validator
    for (const validator of validators) {
      await sql`
        INSERT INTO nft_validators (
          request_id,
          wallet_address,
          email,
          created_at,
          has_validated
        ) VALUES (
          ${requestId},
          ${validator.address.toLowerCase()},
          ${validator.email},
          NOW(),
          false
        )
      `;
    }

    // Send notification emails to validators
    for (const validator of validators) {
      // TODO: Implement email sending logic
      // You can use your preferred email service (SendGrid, AWS SES, etc.)
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error storing validators:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
} 