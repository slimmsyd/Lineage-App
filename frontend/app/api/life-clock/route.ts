import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(req: Request) {
  try {
    const { email, birthDate, timeRemaining, percentageComplete } = await req.json();

    // Connect to database
    await connectToDatabase();

    // Find or create user
    let user = await User.findOne({ email });

    const lifeClockData = {
      initialCalculation: {
        calculatedAt: new Date(),
        totalDays: parseInt(timeRemaining.totalDays),
        totalMonths: Math.floor(parseInt(timeRemaining.totalDays) / 30),
        percentageComplete: parseFloat(percentageComplete),
      },
      emailFrequency: 'daily',
      motivationalEmails: true,
    };

    if (user) {
      // Update existing user
      user.birthDay = new Date(birthDate);
      user.lifeClock = lifeClockData;
      await user.save();
    } else {
      // Create new user
      user = await User.create({
        email,
        name: email.split('@')[0], // Temporary name from email
        birthDay: new Date(birthDate),
        lifeClock: lifeClockData,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Life clock data saved successfully',
      user: {
        email: user.email,
        birthDay: user.birthDay,
        lifeClock: user.lifeClock,
      },
    });
  } catch (error) {
    console.error('Error saving life clock data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save life clock data' },
      { status: 500 }
    );
  }
} 