import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import SupportTicket from '@/models/SupportTicket';

// Connect to MongoDB
const connectDB = async () => {
  if (mongoose.connections[0].readyState) return;
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
};

export async function POST(req: Request) {
  try {
    await connectDB();
    const { name, email, message, userId } = await req.json();

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'Please provide all required fields' },
        { status: 400 }
      );
    }

    // Create support ticket
    const ticket = await SupportTicket.create({
      name,
      email,
      message,
      userId: userId || undefined,
      metadata: {
        userAgent: req.headers.get('user-agent'),
        platform: 'web',
        timestamp: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      ticket: {
        id: ticket._id,
        status: ticket.status
      }
    });

  } catch (error: any) {
    console.error('Support Ticket Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'An error occurred while submitting your support ticket'
      },
      { status: 500 }
    );
  }
} 