import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';

interface FamilyMember {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  familyRole?: string;
  familyConnections: Array<{
    relatedUserId: string;
    relationship: string;
    confirmed: boolean;
  }>;
}

interface FamilyListProps {
  currentPage: string;
  onNodeClick: (id: string) => void;
  className?: string;
  userProfileImage?: string;
}

function getRandomEmoji(userId: string) {
  // List of professional/family-friendly emojis
  const emojis = ['👤', '👨', '👩', '🧑', '👱', '👴', '👵', '🧔', '👶', '🧒'];
  
  // Use userId to consistently get the same emoji for the same user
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
  // Convert the string to UTF-8 before encoding
  const encodedSvg = encodeURIComponent(svg);
  return `data:image/svg+xml,${encodedSvg}`;
}

export function FamilyList({ currentPage, onNodeClick, className, userProfileImage }: FamilyListProps) {
  const { data: session } = useSession();
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // Fetch workspace members and their relationships
  useEffect(() => {
    const fetchWorkspaceMembers = async () => {
      try {
        if (!session?.user?.email) {
          console.error('No user session');
          return;
        }

        // First get current user's data
        const userResponse = await fetch(`/api/users/email/${session.user.email}`);
        const userData = await userResponse.json();
        
        if (!userData.success) {
          console.error('Failed to fetch user data');
          return;
        }

        const currentUser = userData.user;
        setCurrentUserId(currentUser.id);

        // Fetch workspace data
        const workspaceResponse = await fetch(`/api/workspaces/user/${currentUser.id}`);
        const workspaceData = await workspaceResponse.json();

        if (!workspaceData.success) {
          console.error('Failed to fetch workspace data:', workspaceData.error);
          return;
        }

        const workspace = workspaceData.workspace;

        // Create members from workspace members with null checks
        const familyMembers: FamilyMember[] = workspace.members
          .filter((member: any) => member && (member.userId || member)) // Filter out null/undefined members
          .map((member: any) => {
            try {
              // Safely extract user data with fallbacks
              const userData = typeof member.userId === 'object' ? member.userId : member;
              if (!userData) return null;

              // Safely process family connections with null checks
              const familyConnections = (userData.familyConnections || [])
                .filter((conn: any) => conn && conn.relatedUserId) // Filter out invalid connections
                .map((conn: any) => {
                  try {
                    // Handle cases where relatedUserId might be an object or string
                    const relatedUserId = typeof conn.relatedUserId === 'object' ? 
                      conn.relatedUserId._id || conn.relatedUserId.id : 
                      conn.relatedUserId;

                    return {
                      relatedUserId: relatedUserId || '',
                      relationship: conn.relationship || 'Unknown',
                      confirmed: !!conn.confirmed
                    };
                  } catch (error) {
                    console.warn('Error processing family connection:', error);
                    return null;
                  }
                })
                .filter(Boolean); // Remove any null connections

              return {
                id: userData._id || userData.id || 'unknown',
                name: userData.name || 'Unknown Member',
                email: userData.email || '',
                profileImage: userData.profileImage || null,
                familyRole: userData.familyRole || 'Member',
                familyConnections: familyConnections || []
              };
            } catch (error) {
              console.warn('Error processing family member:', error);
              return null;
            }
          })
          .filter(Boolean); // Remove any null members

        // Add current user to the members if not already present and has valid data
        if (currentUser?.id && !familyMembers.find(member => member.id === currentUser.id)) {
          const currentUserConnections = (currentUser.familyConnections || [])
            .filter((conn: any) => conn && conn.relatedUserId)
            .map((conn: any) => {
              try {
                const relatedUserId = typeof conn.relatedUserId === 'object' ? 
                  conn.relatedUserId._id || conn.relatedUserId.id : 
                  conn.relatedUserId;

                return {
                  relatedUserId: relatedUserId || '',
                  relationship: conn.relationship || 'Unknown',
                  confirmed: !!conn.confirmed
                };
              } catch (error) {
                console.warn('Error processing current user connection:', error);
                return null;
              }
            })
            .filter(Boolean);

          familyMembers.push({
            id: currentUser.id,
            name: currentUser.name || 'Current User',
            email: currentUser.email || '',
            profileImage: currentUser.profileImage || null,
            familyRole: currentUser.familyRole || 'Member',
            familyConnections: currentUserConnections
          });
        }

        setMembers(familyMembers);
        setIsLoading(false);

      } catch (error) {
        console.error('Error fetching data:', error);
        setIsLoading(false);
      }
    };

    fetchWorkspaceMembers();
  }, [session]);

  // Debug logging
 
  // Relationship category definitions
  const RELATIONSHIP_CATEGORIES = {
    IMMEDIATE: {
      types: [
        'mother',
        'father',
        'son',
        'daughter',
        'spouse',
        'husband',
        'wife',
        'brother',
        'sister',
        'child',
        'parent'
      ],
      label: 'Immediate Family',
      description: 'Direct family members including parents, siblings, spouse, and children'
    },
    INLAW: {
      types: [
        'mother-in-law',
        'father-in-law',
        'brother-in-law',
        'sister-in-law',
        'son-in-law',
        'daughter-in-law'
      ],
      label: 'In-Laws',
      description: 'Family members by marriage'
    },
    EXTENDED: {
      types: [
        'uncle',
        'aunt',
        'cousin',
        'nephew',
        'niece',
        'grandfather',
        'grandmother',
        'grandson',
        'granddaughter',
        'great-grandfather',
        'great-grandmother',
        'great-grandson',
        'great-granddaughter',
        'step-mother',
        'step-father',
        'step-brother',
        'step-sister',
        'step-son',
        'step-daughter'
      ],
      label: 'Extended Family',
      description: 'Extended family members including aunts, uncles, cousins, and grandparents'
    }
  };

  const getRelationshipCategory = (familyConnections: FamilyMember['familyConnections']) => {
    if (!Array.isArray(familyConnections) || familyConnections.length === 0) {
      return 'all';
    }

    if (!currentUserId) {
      return 'all';
    }

    // Only consider connections that are with the current user
    const userConnections = familyConnections.filter(conn => {
      try {
        // Handle case where relatedUserId might be an object or string
        const relatedId = typeof conn.relatedUserId === 'object' ? 
          (conn.relatedUserId as { _id: string })._id : 
          conn.relatedUserId;
        
        return relatedId === currentUserId;
      } catch (error) {
        console.warn('Error processing connection in category check:', error);
        return false;
      }
    });

    if (userConnections.length === 0) {
      return 'all';
    }

    const hasImmediate = userConnections.some(conn => {
      try {
        const type = (conn.relationship || '').toLowerCase();
        return RELATIONSHIP_CATEGORIES.IMMEDIATE.types.includes(type);
      } catch (error) {
        return false;
      }
    });

    const hasInLaw = userConnections.some(conn => {
      try {
        const type = (conn.relationship || '').toLowerCase();
        return RELATIONSHIP_CATEGORIES.INLAW.types.includes(type);
      } catch (error) {
        return false;
      }
    });

    const hasExtended = userConnections.some(conn => {
      try {
        const type = (conn.relationship || '').toLowerCase();
        return RELATIONSHIP_CATEGORIES.EXTENDED.types.includes(type);
      } catch (error) {
        return false;
      }
    });

    if (hasImmediate) return 'immediate';
    if (hasInLaw) return 'inlaw';
    if (hasExtended) return 'extended';
    return 'all';
  };

  // Update relationship types array to use the categories
  const relationshipTypes = [
    { 
      id: 'all', 
      label: 'All Members', 
      icon: '👥', 
      color: 'from-indigo-500/10 to-indigo-500/5',
      description: 'View all family members'
    },
    { 
      id: 'immediate', 
      label: RELATIONSHIP_CATEGORIES.IMMEDIATE.label, 
      icon: '👨‍👩‍👧‍👦', 
      color: 'from-blue-500/10 to-blue-500/5',
      description: RELATIONSHIP_CATEGORIES.IMMEDIATE.description
    },
    { 
      id: 'extended', 
      label: RELATIONSHIP_CATEGORIES.EXTENDED.label, 
      icon: '👪', 
      color: 'from-violet-500/10 to-violet-500/5',
      description: RELATIONSHIP_CATEGORIES.EXTENDED.description
    },
    { 
      id: 'inlaw', 
      label: RELATIONSHIP_CATEGORIES.INLAW.label, 
      icon: '💑', 
      color: 'from-pink-500/10 to-pink-500/5',
      description: RELATIONSHIP_CATEGORIES.INLAW.description
    }
  ];

  const filteredMembers = members.filter(member => {
    try {
      const matchesSearch = (member.name || '').toLowerCase().includes(searchQuery.toLowerCase());
      if (filterType === 'all') return matchesSearch;
      
      const category = getRelationshipCategory(member.familyConnections || []);
      return matchesSearch && category === filterType;
    } catch (error) {
      console.warn('Error filtering member:', error);
      return false;
    }
  });

  const getRelationshipColor = (relationship: string) => {
    const type = relationship.toLowerCase();
    if (['mother', 'father', 'son', 'daughter', 'parent', 'child'].includes(type)) {
      return 'bg-blue-100 text-blue-700';
    }
    if (['spouse', 'husband', 'wife'].includes(type)) {
      return 'bg-pink-100 text-pink-700';
    }
    if (['brother', 'sister', 'sibling'].includes(type)) {
      return 'bg-green-100 text-green-700';
    }
    if (['uncle', 'aunt', 'nephew', 'niece', 'cousin'].includes(type)) {
      return 'bg-orange-100 text-orange-700';
    }
    if (['grandfather', 'grandmother', 'grandson', 'granddaughter'].includes(type)) {
      return 'bg-purple-100 text-purple-700';
    }
    return 'bg-gray-100 text-gray-700';
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {isLoading ? (
        <div className="flex items-center justify-center h-full">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-r-2 border-blue-500 animate-spin-reverse"></div>
            <div className="absolute inset-4 rounded-full border-b-2 border-violet-500 animate-spin"></div>
          </div>
        </div>
      ) : (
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
                placeholder="Search family members..."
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
              {relationshipTypes.map(type => (
                <motion.button
                  key={type.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setFilterType(type.id)}
                  className={`group relative px-4 py-2.5 rounded-xl text-sm whitespace-nowrap transition-all duration-300 flex items-center gap-2 min-w-[140px] justify-center
                    ${filterType === type.id 
                      ? 'bg-gradient-to-b from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                      : `bg-gradient-to-b ${type.color} text-gray-700 hover:shadow-md`}`}
                >
                  <span className="text-lg">{type.icon}</span>
                  {type.label}
                  
                  {/* Tooltip */}
                  <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-48 p-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                    {type.description}
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Members List */}
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto relative">
              <AnimatePresence mode="popLayout">
                {filteredMembers.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="col-span-full text-center py-16"
                  >
                    <div className="text-6xl mb-4 opacity-75">🔍</div>
                    <h3 className="text-xl font-medium text-gray-900 mb-2">No members found</h3>
                    <p className="text-gray-500 max-w-sm mx-auto">Try adjusting your search criteria or filter to find family members</p>
                  </motion.div>
                ) : (
                  filteredMembers.map((member, index) => (
                    <motion.div
                      key={member.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => onNodeClick(member.id)}
                      className="group relative bg-white rounded-3xl hover:shadow-lg transition-all duration-300 overflow-visible cursor-pointer border border-gray-100/50"
                    >
                      {/* Tooltip */}
                      {member.familyConnections.length > 2 && (
                        <div 
                          className="absolute invisible group-hover:visible opacity-0 group-hover:opacity-100 
                            transition-all duration-500 group-hover:delay-75 delay-200
                            z-[100] pointer-events-none"
                          style={{
                            left: 'calc(100% + 0.5rem)',
                            top: '50%',
                            transform: 'translateY(-50%)'
                          }}
                        >
                          <div className="bg-white shadow-xl border border-gray-100 rounded-2xl p-4 
                            backdrop-blur-xl min-w-[280px] relative
                            opacity-0 group-hover:opacity-100 transition-opacity duration-500 group-hover:delay-75 delay-200"
                          >
                            <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 
                              bg-white border-l border-t border-gray-100 rotate-45"
                            />
                            
                            <h4 className="text-sm font-medium text-gray-900 mb-3">
                              Family Connections
                            </h4>
                            
                            <div className="space-y-2 z-50">
                              {member.familyConnections.map((rel, idx) => {
                                const relatedUser = members.find(n => n.id === rel.relatedUserId);
                                return (
                                  <div 
                                    key={`${rel.relatedUserId}-${idx}`}
                                    className="flex items-center gap-2 p-2 rounded-xl bg-gray-50 
                                      hover:bg-gray-100 transition-colors"
                                  >
                                    <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0">
                                      <img 
                                        src={relatedUser?.profileImage || emojiToImageUrl(getRandomEmoji(rel.relatedUserId))}
                                        alt={relatedUser?.name || 'Family member'}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-gray-900 truncate">
                                        {relatedUser?.name || 'Unknown Member'}
                                      </p>
                                      <p className="text-xs text-gray-500 capitalize">
                                        {rel.relationship}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="p-5">
                        <div className="flex items-center gap-4">
                          {/* Profile Image */}
                          <div className="relative flex-shrink-0">
                            <img
                              src={member.profileImage || emojiToImageUrl(getRandomEmoji(member.id))}
                              alt={member.name}
                              className="w-16 h-16 rounded-2xl object-cover transition-transform duration-300 group-hover:scale-102"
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

                          {/* Member Info */}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 truncate text-base group-hover:text-indigo-600 transition-colors">
                              {member.name}
                            </h3>
                            <p className="text-xs text-gray-500 mb-2">{member.email}</p>
                            
                            {/* Relationship Tags */}
                            <div className="flex flex-wrap gap-1.5">
                              {member.familyConnections
                                .filter((rel, index, self) => {
                                  const key = `${rel.relatedUserId}-${rel.relationship}`;
                                  return index === self.findIndex(r => 
                                    `${r.relatedUserId}-${r.relationship}` === key
                                  );
                                })
                                .slice(0, 2) // Show only first 2 relationships
                                .map((rel, idx) => {
                                  const relatedUser = members.find(n => n.id === rel.relatedUserId);
                                  return (
                                    <span
                                      key={`${rel.relatedUserId}-${idx}`}
                                      className={`px-2 py-0.5 rounded-lg text-[10px] font-medium ${getRelationshipColor(rel.relationship)} transition-all duration-300`}
                                    >
                                      {rel.relationship}
                                      {relatedUser && ` · ${relatedUser.name.split(' ')[0]}`}
                                    </span>
                                  );
                                })}
                              {member.familyConnections.length > 2 && (
                                <span className="text-[10px] text-gray-400 px-1">
                                  +{member.familyConnections.length - 2} more
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
} 