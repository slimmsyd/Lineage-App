import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';

interface Member {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  birthDay?: string;
  joinedAt: string;
  familyRole?: string;
  userId?: {
    _id: string;
    name: string;
    email: string;
    profileImage?: string;
    birthDay?: string;
    joinedAt: string;
    familyRole?: string;
  };
}

interface AgeGroup {
  id: string;
  label: string;
  minAge: number;
  maxAge?: number;
  icon: string;
  color: string;
  description: string;
  gradient: string;
}

interface AgeGroupViewProps {
  currentPage: string;
  onNodeClick: (nodeId: string) => void;
  className?: string;
  userProfileImage?: string;
}

const AGE_GROUPS: AgeGroup[] = [
  { 
    id: 'children',
    label: "Children (0-12)",
    minAge: 0,
    maxAge: 12,
    icon: "🎈",
    color: "indigo",
    gradient: "from-indigo-500/10 to-indigo-500/5",
    description: "Our youngest family members, full of wonder and joy"
  },
  { 
    id: 'teenagers',
    label: "Teenagers (13-19)",
    minAge: 13,
    maxAge: 19,
    icon: "🌟",
    color: "violet",
    gradient: "from-violet-500/10 to-violet-500/5",
    description: "Growing, learning, and discovering their path"
  },
  { 
    id: 'young-adults',
    label: "Young Adults (20-35)",
    minAge: 20,
    maxAge: 35,
    icon: "✨",
    color: "blue",
    gradient: "from-blue-500/10 to-blue-500/5",
    description: "Building their future and making their mark"
  },
  { 
    id: 'adults',
    label: "Adults (36-50)",
    minAge: 36,
    maxAge: 50,
    icon: "🌿",
    color: "emerald",
    gradient: "from-emerald-500/10 to-emerald-500/5",
    description: "Nurturing the family with wisdom and care"
  },
  { 
    id: 'mature',
    label: "Mature Adults (51-65)",
    minAge: 51,
    maxAge: 65,
    icon: "🌺",
    color: "amber",
    gradient: "from-amber-500/10 to-amber-500/5",
    description: "Sharing life's wisdom with the next generation"
  },
  { 
    id: 'seniors',
    label: "Seniors (65+)",
    minAge: 65,
    icon: "👑",
    color: "rose",
    gradient: "from-rose-500/10 to-rose-500/5",
    description: "Our cherished elders, guardians of family traditions"
  },
  { 
    id: 'unspecified',
    label: "Age Not Specified",
    minAge: -1,
    icon: "💫",
    color: "gray",
    gradient: "from-gray-500/10 to-gray-500/5",
    description: "Family members who recently joined us"
  }
];

function getRandomEmoji(userId: string) {
  const emojis = ['👤', '👨', '👩', '🧑', '👱', '👴', '👵', '🧔', '👶', '🧒'];
  const charSum = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return emojis[charSum % emojis.length];
}

function emojiToImageUrl(emoji: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
      <rect width="100" height="100" fill="#f0f0f0"/>
      <text x="50" y="50" font-size="60" text-anchor="middle" dominant-baseline="central" font-family="system-ui">
        ${emoji}
      </text>
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function AgeGroupView({ currentPage, onNodeClick, className = "", userProfileImage }: AgeGroupViewProps) {
  const { data: session } = useSession();
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const router = useRouter();

  useEffect(() => {
    const fetchWorkspaceMembers = async () => {
      try {
        if (!session?.user?.email) {
          console.error('No user session');
          return;
        }

        const userResponse = await fetch(`/api/users/email/${session.user.email}`);
        const userData = await userResponse.json();
        
        if (!userData.success) {
          console.error('Failed to fetch user data');
          return;
        }

        const currentUser = userData.user;
        const workspaceResponse = await fetch(`/api/workspaces/user/${currentUser.id}`);
        const workspaceData = await workspaceResponse.json();

        if (!workspaceData.success) {
          console.error('Failed to fetch workspace data:', workspaceData.error);
          return;
        }

        // Fetch detailed user data for each member including birthdays
        const memberPromises = workspaceData.workspace.members
          .filter((member: any) => member && (member.userId || member))
          .map(async (member: any) => {
            const memberData = typeof member.userId === 'object' ? member.userId : member;
            if (!memberData || !memberData.email) return null;

            try {
              const memberResponse = await fetch(`/api/users/email/${memberData.email}`);
              const detailedMemberData = await memberResponse.json();
              
              if (!detailedMemberData.success) return null;
              
              const userData = detailedMemberData.user;
              return {
                id: userData._id || userData.id || 'unknown',
                name: userData.name || 'Unknown Member',
                email: userData.email || '',
                profileImage: userData.profileImage || null,
                birthDay: userData.birthDay || null,
                joinedAt: member.joinedAt || userData.createdAt || new Date().toISOString(),
                familyRole: userData.familyRole || 'Member'
              };
            } catch (error) {
              console.error(`Error fetching detailed data for member ${memberData.email}:`, error);
              return null;
            }
          });

        const processedMembers = (await Promise.all(memberPromises)).filter(Boolean);

        // Add current user if not already in the list
        if (!processedMembers.find((m: Member) => m.id === currentUser.id)) {
          processedMembers.push({
            id: currentUser.id,
            name: currentUser.name || 'Current User',
            email: currentUser.email || '',
            profileImage: currentUser.profileImage || null,
            birthDay: currentUser.birthDay || null,
            joinedAt: currentUser.createdAt || new Date().toISOString(),
            familyRole: currentUser.familyRole || 'Member'
          });
        }

        setMembers(processedMembers);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching workspace members:', error);
        setIsLoading(false);
      }
    };

    fetchWorkspaceMembers();
  }, [session]);

  const calculateAge = (birthDay: string): number => {
    const birthDate = new Date(birthDay);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getMembersByAgeGroup = (members: Member[], ageGroup: AgeGroup) => {
    const filteredMembers = members.filter(member => 
      member.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (ageGroup.minAge === -1) {
      return filteredMembers
        .filter(member => !member.birthDay)
        .sort((a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime());
    }

    return filteredMembers
      .filter(member => {
        if (!member.birthDay) return false;
        const age = calculateAge(member.birthDay);
        return age >= ageGroup.minAge && (!ageGroup.maxAge || age <= ageGroup.maxAge);
      })
      .sort((a, b) => calculateAge(a.birthDay!) - calculateAge(b.birthDay!));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-r-2 border-blue-500 animate-spin-reverse"></div>
          <div className="absolute inset-4 rounded-full border-b-2 border-violet-500 animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="h-full"
      >
        {/* Search and Filter Header */}
        <div className="mb-6 space-y-4 sticky top-0 bg-white/80 backdrop-blur-xl p-6 border-b border-gray-100 z-10 shadow-sm">
          <div className="relative max-w-2xl mx-auto">
            <Input
              type="text"
              placeholder="Search family members by name..."
              className="w-full pl-12 h-12 bg-gray-50/50 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/30 transition-all duration-300"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <svg
              className="absolute left-4 top-4 h-4 w-4 text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide max-w-2xl mx-auto">
            {AGE_GROUPS.map(group => (
              <motion.button
                key={group.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedGroup(group.id)}
                className={`group relative px-4 py-2.5 rounded-xl text-sm whitespace-nowrap transition-all duration-300 flex items-center gap-2 min-w-[140px] justify-center
                  ${selectedGroup === group.id 
                    ? 'bg-gradient-to-b from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                    : `bg-gradient-to-b ${group.gradient} text-gray-700 hover:shadow-md`}`}
              >
                <span className="text-lg">{group.icon}</span>
                {group.label}
                
                {/* Tooltip */}
                <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-48 p-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                  {group.description}
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Members Grid */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto">
            <AnimatePresence mode="popLayout">
              {AGE_GROUPS.map((group) => {
                const groupMembers = getMembersByAgeGroup(members, group);
                if (groupMembers.length === 0 || (selectedGroup !== 'all' && selectedGroup !== group.id)) return null;

                return (
                  <motion.div
                    key={group.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="col-span-full"
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <span className="text-2xl">{group.icon}</span>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{group.label}</h3>
                        <p className="text-sm text-gray-500">{group.description}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {groupMembers.map((member, index) => (
                        <motion.div
                          key={member.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => onNodeClick(member.id)}
                          className="group relative bg-white rounded-3xl hover:shadow-lg transition-all duration-300 overflow-visible cursor-pointer border border-gray-100/50"
                        >
                          <div className="p-5">
                            <div className="flex items-center gap-4">
                              <div className="relative flex-shrink-0">
                                <img
                                  src={member.profileImage && member.profileImage !== 'undefined' ? member.profileImage : emojiToImageUrl(getRandomEmoji(member.id))}
                                  alt={member.name}
                                  className="w-16 h-16 rounded-2xl object-cover transition-transform duration-300 group-hover:scale-102"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.src = emojiToImageUrl(getRandomEmoji(member.id));
                                  }}
                                />
                                {member.familyRole && (
                                  <Badge
                                    variant="secondary"
                                    className="absolute text-black -bottom-2 left-1/2 -translate-x-1/2 text-[10px] px-2 py-0.5 bg-white/90 backdrop-blur-sm border-none shadow-sm"
                                  >
                                    {member.familyRole}
                                  </Badge>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-gray-900 truncate text-base group-hover:text-indigo-600 transition-colors">
                                  {member.name}
                                </h4>
                                <p className="text-xs text-gray-500 mb-2">{member.email}</p>
                                {member.birthDay ? (
                                  <p className="text-xs text-gray-500 flex items-center gap-1">
                                    <span>Age: {calculateAge(member.birthDay)}</span>
                                  </p>
                                ) : (
                                  <p className="text-xs text-gray-500 flex items-center gap-1">
                                    <span>Joined: {new Date(member.joinedAt).toLocaleDateString()}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
} 