import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';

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

        // Create members from workspace members
        const familyMembers: FamilyMember[] = workspace.members.map((member: any) => {
          const userData = typeof member.userId === 'object' ? member.userId : member;
          
          console.log('Processing member userData:', userData);
          
          return {
            id: userData._id,
            name: userData.name || 'Unknown Member',
            email: userData.email,
            profileImage: userData.profileImage,
            familyRole: userData.familyRole || 'Member',
            familyConnections: userData.familyConnections || []
          };
        });

        // Add current user to the members if not already present
        if (!familyMembers.find(member => member.id === currentUser.id)) {
          familyMembers.push({
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            profileImage: currentUser.profileImage,
            familyRole: currentUser.familyRole || 'Member',
            familyConnections: currentUser.familyConnections || []
          });
        }

        console.log('Final family members:', familyMembers);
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
  console.log('FamilyList received members:', members);

  const relationshipTypes = [
    { id: 'all', label: 'All Members', icon: '👥' },
    { id: 'immediate', label: 'Immediate Family', icon: '👨‍👩‍👧‍👦' },
    { id: 'extended', label: 'Extended Family', icon: '👪' },
    { id: 'inlaw', label: 'In-Laws', icon: '💑' },
  ];

  const getRelationshipCategory = (familyConnections: FamilyMember['familyConnections']) => {
    const hasImmediate = familyConnections.some(conn => {
      const type = conn.relationship.toLowerCase();
      return ['mother', 'father', 'son', 'daughter', 'spouse', 'husband', 'wife', 'brother', 'sister'].includes(type);
    });

    const hasInLaw = familyConnections.some(conn => {
      const type = conn.relationship.toLowerCase();
      return ['mother-in-law', 'father-in-law', 'brother-in-law', 'sister-in-law'].includes(type);
    });

    if (hasImmediate) return 'immediate';
    if (hasInLaw) return 'inlaw';
    return 'extended';
  };

  const filteredMembers = members.filter(member => {


    console.log('Member in filter members:', member);


    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterType === 'all') return matchesSearch;
    
    const category = getRelationshipCategory(member.familyConnections);
    return matchesSearch && category === filterType;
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      ) : (
        <>
          {/* Search and Filter Header */}
          <div className="mb-6 space-y-4 sticky top-0 bg-white/95 backdrop-blur-sm p-4 border-b z-10">
            <div className="relative">
              <Input
                type="text"
                placeholder="Search family members..."
                className="w-full pl-10 bg-white/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg
                className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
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
            
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {relationshipTypes.map(type => (
                <Button
                  key={type.id}
                  variant={filterType === type.id ? "default" : "outline"}
                  onClick={() => setFilterType(type.id)}
                  className="whitespace-nowrap"
                >
                  <span className="mr-2">{type.icon}</span>
                  {type.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Members List */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredMembers.length === 0 ? (
                <div className="col-span-2 text-center py-8">
                  <div className="text-4xl mb-2">🔍</div>
                  <h3 className="text-lg font-medium text-gray-900">No members found</h3>
                  <p className="text-gray-500">Try adjusting your search or filter</p>
                </div>
              ) : (
                filteredMembers.map(member => (
                  <div
                    key={member.id}
                    onClick={() => onNodeClick(member.id)}
                    className="group bg-white border border-gray-100 rounded-xl hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer"
                  >
                    <div className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="relative">
                          <img
                            src={member.profileImage || '/dashboard/avatar.jpeg'}
                            alt={member.name}
                            className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
                          />
                          {member.familyRole && (
                            <Badge
                              variant="secondary"
                              className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs"
                            >
                              {member.familyRole}
                            </Badge>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                            {member.name}
                          </h3>
                          <p className="text-sm text-gray-500 mb-2">{member.email}</p>
                          
                          {/* Relationship Tags */}
                          <div className="flex flex-wrap gap-1.5">
                            {member.familyConnections
                              .filter((rel, index, self) => {
                                const key = `${rel.relatedUserId}-${rel.relationship}`;
                                return index === self.findIndex(r => 
                                  `${r.relatedUserId}-${r.relationship}` === key
                                );
                              })
                              .map((rel, idx) => {
                                const relatedUser = members.find(n => n.id === rel.relatedUserId);
                                return (
                                  <span
                                    key={`${rel.relatedUserId}-${idx}`}
                                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${getRelationshipColor(rel.relationship)}`}
                                  >
                                    {rel.relationship}
                                    {relatedUser && ` • ${relatedUser.name.split(' ')[0]}`}
                                  </span>
                                );
                              })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
} 