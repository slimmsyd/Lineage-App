import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, name, password } = body;

    if (!email || !name || !password) {
      return NextResponse.json({
        success: false,
        message: 'Email, name, and password are required',
      }, { status: 400 });
    }

    console.log("Logging the email in the signup route:", email);
    console.log("Logging the name in the signup route:", name);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({
        success: false,
        message: 'User already exists',
      }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        familyRole: 'pending',
      },
    });

    console.log("User created:", { id: user.id, email: user.email, name: user.name, familyRole: user.familyRole });

    return NextResponse.json({
      success: true,
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        familyRole: user.familyRole,
      },
    });
  } catch (error: any) {
    console.error('Error creating user:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to create user',
    }, { status: 500 });
  }
}
