import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import SupportTicket from '@/models/SupportTicket';
import dbConnect from '@/lib/dbConnect';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    console.log("Session", session);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { title, description, type, priority } = body;

    // Validate required fields
    if (!title || !description || !type) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Connect to database
    await dbConnect();

    // Prepare ticket data
    const ticketData = {
      title,
      description,
      type,
      priority,
      submittedBy: session.user.email,
      submitterName: session.user.name || 'Anonymous',
      status: 'OPEN',
    };

    console.log('Creating ticket with data:', ticketData);

    // Create new support ticket
    const ticket = await SupportTicket.create(ticketData);

    console.log('Created ticket:', ticket);

    return NextResponse.json(ticket, { status: 201 });
  } catch (error: any) {
    console.error('Support ticket creation error:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    
    return NextResponse.json(
      { 
        error: 'Failed to create support ticket',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    await dbConnect();

    // Get all tickets submitted by the user
    const tickets = await SupportTicket.find({ submittedBy: session.user.email })
      .sort({ createdAt: -1 });

    return NextResponse.json(tickets);
  } catch (error) {
    console.error('Support ticket fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch support tickets' },
      { status: 500 }
    );
  }
} 