import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongoose';
import User from '@/app/api/models/User';

export async function GET(
  request: Request,
  { params }: { params: { email: string } }
) {
  try {
    await connectToDatabase();

    const user = await User.findOne({ email: params.email })
      .populate({
        path: 'workspaces.workspaceId',
        model: 'Workspace'
      })
      .populate({
        path: 'workspaces.familyRelations.relatedUser',
        model: 'User',
        select: 'name email profileImage familyRole'
      });

    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'User not found'
      });
    }

    // Transform the user data to include family relations in a more accessible format
    const userData = user.toObject();
    
    // Add a familyConnections array at the top level for easier access
    userData.familyConnections = userData.workspaces.reduce((connections: any[], workspace: any) => {
      if (workspace.familyRelations) {
        const workspaceConnections = workspace.familyRelations.map((relation: any) => ({
          workspaceId: workspace.workspaceId._id,
          workspaceName: workspace.workspaceId.name,
          relationshipType: relation.relationshipType,
          member: {
            id: relation.relatedUser._id,
            name: relation.relatedUser.name,
            email: relation.relatedUser.email,
            profileImage: relation.relatedUser.profileImage,
            familyRole: relation.relatedUser.familyRole
          }
        }));
        return [...connections, ...workspaceConnections];
      }
      return connections;
    }, []);

    return NextResponse.json({
      success: true,
      user: userData
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch user'
    });
  }
} 