import { runUploadTest } from '@/lib/ardriveUtils';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const result = await runUploadTest();
    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('ArDrive test failed:', error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
} 