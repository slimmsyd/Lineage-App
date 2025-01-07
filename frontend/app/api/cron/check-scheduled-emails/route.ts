import { NextResponse } from 'next/server';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    // Call the checkScheduledEmails endpoint
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/checkScheduledEmails`, {
      method: 'POST',
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Cron job failed:', error);
    return NextResponse.json({ error: 'Cron job failed' }, { status: 500 });
  }
} 