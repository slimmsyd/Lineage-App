import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/app/api/models/User';

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { email, name } = body;


    console.log("Logging the email in the signup route:", email);
    console.log("Logging the name in the signup route:", name);

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ 
        success: false, 
        message: 'User already exists' 
      }, { status: 400 });
    }

    // Create new user
    const user = await User.create({
      email,
      name,
      familyRole: 'pending', // This will be updated in the role selection step
    });

    return NextResponse.json({ 
      success: true, 
      message: 'User created successfully',
      user 
    });
  } catch (error: any) {
    console.error('Error creating user:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to create user' 
    }, { status: 500 });
  }
} 