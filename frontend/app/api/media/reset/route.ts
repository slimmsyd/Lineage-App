import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/dbConnect';

export async function POST() {
  try {
    await dbConnect();
    
    // Drop the media collection
    await mongoose.connection.collection('media').drop();
    
    return NextResponse.json({ 
      success: true, 
      message: 'Media collection dropped successfully' 
    });
  } catch (error) {
    console.error('Error dropping collection:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to drop collection' 
    }, { status: 500 });
  }
} 