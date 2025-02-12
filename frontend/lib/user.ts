interface UserDetails {
  id: string;
  name: string;
  email: string;
  avatar: string;
  profileImage?: string;
  rewardPoints: number;
  role: string;
  familyRole: string;
  workspaceId?: string;
  bio?: string;
  phoneNumber?: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function fetchUserDetails(): Promise<UserDetails> {
  try {
    const response = await fetch('/api/user/details', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // This ensures cookies are sent with the request
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user details');
    }

    const data = await response.json();
    return {
      ...data,
      createdAt: new Date(data.createdAt),
      updatedAt: new Date(data.updatedAt),
      familyRole: data.familyRole || 'Member',
      role: data.role || 'member'
    };
  } catch (error) {
    console.error('Error fetching user details:', error);
    throw error;
  }
} 