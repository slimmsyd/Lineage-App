import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/app/api/models/User';
import Workspace from '@/app/api/models/Workspace';

export async function GET(req: Request) {
  try {
    await dbConnect();
    
    // For now, using hardcoded email. Later this should use session/auth
    const user = await User.findOne({ email: 'ssanderss444@gmail.com' })
      .populate({
        path: 'workspaces.workspaceId',
        model: Workspace,
        select: 'name'
      });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      workspaces: user.workspaces,
      primaryWorkspaceId: user.primaryWorkspaceId
    });
  } catch (error: any) {
    console.error('Error fetching workspaces:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 