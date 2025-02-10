import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/lib/authOptions';

export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const { requestId, accept } = await request.json();
    
    console.log('Processing relationship request:', { requestId, accept });
    
    // Find both users involved in the relationship
    const currentUser = await User.findById(params.userId);
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'Current user not found' },
        { status: 404 }
      );
    }

    // Find the pending connection in current user's connections
    const pendingConnection = currentUser.familyConnections?.find(
      (conn: any) => conn._id.toString() === requestId && !conn.confirmed
    );

    if (!pendingConnection) {
      return NextResponse.json(
        { success: false, error: 'Relationship request not found' },
        { status: 404 }
      );
    }

    const relatedUser = await User.findById(pendingConnection.relatedUserId);
    if (!relatedUser) {
      return NextResponse.json(
        { success: false, error: 'Related user not found' },
        { status: 404 }
      );
    }

    if (accept) {
      // Update the connection status for both users
      await User.updateOne(
        { 
          _id: currentUser._id,
          'familyConnections._id': pendingConnection._id
        },
        { 
          $set: { 'familyConnections.$.confirmed': true }
        }
      );

      // Find and update the corresponding connection for the related user
      const relatedUserConnection = relatedUser.familyConnections?.find(
        (conn: any) => 
          conn.relatedUserId.toString() === currentUser._id.toString() &&
          !conn.confirmed
      );

      if (relatedUserConnection) {
        await User.updateOne(
          {
            _id: relatedUser._id,
            'familyConnections._id': relatedUserConnection._id
          },
          {
            $set: { 'familyConnections.$.confirmed': true }
          }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Relationship confirmed successfully'
      });
    } else {
      // If rejected, remove the connection from both users
      await Promise.all([
        User.updateOne(
          { _id: currentUser._id },
          { $pull: { familyConnections: { _id: pendingConnection._id } } }
        ),
        User.updateOne(
          { _id: relatedUser._id },
          { 
            $pull: { 
              familyConnections: { 
                relatedUserId: currentUser._id,
                confirmed: false 
              } 
            } 
          }
        )
      ]);

      return NextResponse.json({
        success: true,
        message: 'Relationship request rejected'
      });
    }
  } catch (error) {
    console.error('Error processing relationship response:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process relationship response' },
      { status: 500 }
    );
  }
} 