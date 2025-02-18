import { NextResponse } from 'next/server';
import { createArDriveServer } from '@/lib/server/ardriveServer';

export async function POST(request: Request) {
  try {
    const { driveName } = await request.json();

    if (!driveName) {
      return NextResponse.json({ 
        success: false, 
        error: 'Drive name is required' 
      }, { status: 400 });
    }

    const drive = await createArDriveServer(driveName);

    return NextResponse.json({
      success: true,
      drive
    });

  } catch (error: any) {
    console.error('Error creating ArDrive:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || 'Failed to create ArDrive drive' 
    }, { status: 500 });
  }
} 