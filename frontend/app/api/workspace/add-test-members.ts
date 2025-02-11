import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import Workspace from '../models/Workspace';

const testMembers = [
  {
    name: "Sarah Johnson",
    email: "sarah.test@example.com",
    familyRole: "Mother",
    gender: "Female",
    occupation: "Teacher",
    location: "New York",
    birthDay: "1975-05-15",
    maritalStatus: "Married",
    profileImage: "/dashboard/avatar-woman-1.jpg",
  },
  {
    name: "Michael Johnson",
    email: "michael.test@example.com",
    familyRole: "Father",
    gender: "Male",
    occupation: "Engineer",
    location: "New York",
    birthDay: "1973-08-22",
    maritalStatus: "Married",
    profileImage: "/dashboard/avatar-man-1.jpg",
  },
  {
    name: "Emily Johnson",
    email: "emily.test@example.com",
    familyRole: "Daughter",
    gender: "Female",
    occupation: "Student",
    location: "New York",
    birthDay: "2005-03-10",
    maritalStatus: "Single",
    profileImage: "/dashboard/avatar-woman-2.jpg",
  },
  {
    name: "David Johnson",
    email: "david.test@example.com",
    familyRole: "Son",
    gender: "Male",
    occupation: "Student",
    location: "New York",
    birthDay: "2008-11-30",
    maritalStatus: "Single",
    profileImage: "/dashboard/avatar-man-2.jpg",
  },
  {
    name: "Margaret Wilson",
    email: "margaret.test@example.com",
    familyRole: "Grandmother",
    gender: "Female",
    occupation: "Retired",
    location: "Boston",
    birthDay: "1950-12-25",
    maritalStatus: "Widowed",
    profileImage: "/dashboard/avatar-woman-3.jpg",
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    await dbConnect();

    // Get current user
    const currentUser = await User.findOne({ email: session.user?.email });
    if (!currentUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get current workspace
    const workspace = await Workspace.findOne({ 'members.userId': currentUser._id });
    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Workspace not found' });
    }

    // Create test users and add them to workspace
    const createdUsers = [];
    for (const member of testMembers) {
      // Create or update test user
      const user = await User.findOneAndUpdate(
        { email: member.email },
        {
          ...member,
          password: 'hashed_password_here', // You should properly hash this in production
        },
        { upsert: true, new: true }
      );
      createdUsers.push(user);

      // Add to workspace if not already a member
      if (!workspace.members.some(m => m.userId.toString() === user._id.toString())) {
        workspace.members.push({
          userId: user._id,
          role: 'member',
          invitedBy: currentUser._id
        });
      }
    }

    // Set up family connections
    const [mother, father, daughter, son, grandmother] = createdUsers;

    // Clear existing connections for test users
    for (const user of createdUsers) {
      user.familyConnections.splice(0, user.familyConnections.length);
    }

    // Add family connections
    mother.familyConnections.push(
      { relatedUserId: father._id, relationship: 'Spouse', confirmed: true },
      { relatedUserId: daughter._id, relationship: 'Mother', confirmed: true },
      { relatedUserId: son._id, relationship: 'Mother', confirmed: true },
      { relatedUserId: grandmother._id, relationship: 'Daughter', confirmed: true }
    );

    father.familyConnections.push(
      { relatedUserId: mother._id, relationship: 'Spouse', confirmed: true },
      { relatedUserId: daughter._id, relationship: 'Father', confirmed: true },
      { relatedUserId: son._id, relationship: 'Father', confirmed: true }
    );

    daughter.familyConnections.push(
      { relatedUserId: mother._id, relationship: 'Daughter', confirmed: true },
      { relatedUserId: father._id, relationship: 'Daughter', confirmed: true },
      { relatedUserId: son._id, relationship: 'Sister', confirmed: true },
      { relatedUserId: grandmother._id, relationship: 'Granddaughter', confirmed: true }
    );

    son.familyConnections.push(
      { relatedUserId: mother._id, relationship: 'Son', confirmed: true },
      { relatedUserId: father._id, relationship: 'Son', confirmed: true },
      { relatedUserId: daughter._id, relationship: 'Brother', confirmed: true },
      { relatedUserId: grandmother._id, relationship: 'Grandson', confirmed: true }
    );

    grandmother.familyConnections.push(
      { relatedUserId: mother._id, relationship: 'Mother', confirmed: true },
      { relatedUserId: daughter._id, relationship: 'Grandmother', confirmed: true },
      { relatedUserId: son._id, relationship: 'Grandmother', confirmed: true }
    );

    // Save all updates
    await Promise.all([
      ...createdUsers.map(user => user.save()),
      workspace.save()
    ]);

    return res.status(200).json({
      success: true,
      message: 'Test members added successfully',
      users: createdUsers,
    });

  } catch (error) {
    console.error('Error adding test members:', error);
    return res.status(500).json({ success: false, message: 'Error adding test members' });
  }
} 