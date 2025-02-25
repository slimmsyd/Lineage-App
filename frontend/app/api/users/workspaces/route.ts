import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { getUserModel } from '@/app/api/models/User';
import { getWorkspaceModel } from '@/app/api/models/Workspace';

export async function GET(request: Request) {
  try {
    // Connect to database and get models
    console.log('Connecting to database...');
    await dbConnect();
    console.log('Connected to database successfully');

    const User = await getUserModel();
    const Workspace = await getWorkspaceModel();
    console.log('Models initialized successfully');

    // Get email from query params
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    console.log('Searching for user with email:', email);

    if (!email) {
      return NextResponse.json({ 
        success: false, 
        error: 'Email is required' 
      }, { status: 400 });
    }

    // Find user by email
    console.log('Finding user...');
    const user = await User.findOne({ email }).lean();
    console.log('User found:', user ? 'Yes' : 'No');
    
    if (!user) {
      return NextResponse.json({ 
        success: false, 
        error: 'User not found' 
      }, { status: 404 });
    }

    console.log('User ID:', user._id);

    // Get user's workspaces with populated data
    console.log('Finding workspaces for user...');
    const workspaces = await Workspace.find({
      'members.userId': user._id
    })
    .populate('members.userId', 'name email profileImage')
    .lean();

    console.log('Found workspaces:', workspaces.length);

    const mappedWorkspaces = workspaces.map(workspace => {
      const memberRole = workspace.members.find(member => 
        member.userId && member.userId._id && 
        member.userId._id.toString() === user._id.toString()
      )?.role || 'member';

      console.log('Mapping workspace:', {
        workspaceId: workspace._id,
        memberRole,
        memberCount: workspace.members.length
      });

      return {
        workspaceId: workspace,
        role: memberRole
      };
    });

    return NextResponse.json({
      success: true,
      workspaces: mappedWorkspaces
    });

  } catch (error: any) {
    console.error('Detailed error in workspaces route:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      code: error.code
    });

    return NextResponse.json({ 
      success: false, 
      error: error.message || 'Failed to fetch workspaces',
      details: {
        name: error.name,
        code: error.code
      }
    }, { status: 500 });
  }
} 