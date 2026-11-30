import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { FamilyTreeProps } from '@/types/user';
import { SimulationNodeDatum } from 'd3';
import { useSession } from 'next-auth/react';

interface TreeNode extends SimulationNodeDatum {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  familyRole?: string;
  gender?: string;
  occupation?: string;
  location?: string;
  birthday?: string;
  relationships: Array<{
    relatedUserId: string;
    relationship: string;
    confirmed: boolean;
  }>;
  userDetails?: {
    id: string;
    name: string;
    email: string;
    profileImage: string;
    familyRole: string;
    gender: string;
    occupation: string;
    location: string;
    birthDay: string;
    maritalStatus: string;
    bio: string;
    phoneNumber: string;
  };
}

interface TreeLink extends d3.SimulationLinkDatum<TreeNode> {
  type: string;
}

interface PopupState {
  nodeId: string;
  x: number;
  y: number;
}

interface SelectedNodeInfo {
  node: TreeNode;
  x: number;
  y: number;
}

interface HoverState {
  nodeId: string;
  x: number;
  y: number;
  timer?: NodeJS.Timeout;
}

interface WorkspaceMember {
  userId: string;
  email: string;
  role: string;
  invitedBy?: string;
  relationshipToInviter?: string;
}

interface FamilyConnection {
  relatedUserId: string | null;
  relationship: string;
  confirmed: boolean;
}

// Add this function before the FamilyTree component
function filterValidLinks(nodes: TreeNode[], links: TreeLink[]): TreeLink[] {
  const nodeIds = new Set(nodes.map(node => node.id));
  return links.filter(link => {
    const sourceId = typeof link.source === 'string' ? link.source : 
                    typeof link.source === 'number' ? link.source.toString() :
                    link.source?.id;
    const targetId = typeof link.target === 'string' ? link.target :
                    typeof link.target === 'number' ? link.target.toString() :
                    link.target?.id;
    return nodeIds.has(sourceId) && nodeIds.has(targetId);
  });
}

// Add this function at the top of the file, after the imports
function getRandomEmoji(userId: string) {
  // List of professional/family-friendly emojis
  const emojis = ['👤', '👨', '👩', '🧑', '👱', '👴', '👵', '🧔', '👶', '🧒'];
  
  // Use userId to consistently get the same emoji for the same user
  const charSum = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return emojis[charSum % emojis.length];
}

// Add this function to create an SVG data URL from emoji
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

export function FamilyTree({ currentPage, onNodeClick, className, userProfileImage }: FamilyTreeProps) {
  const { data: session, status } = useSession();
  const svgRef = useRef<SVGSVGElement>(null);
  const [activePopup, setActivePopup] = useState<PopupState | null>(null);
  const [nodes, setNodes] = useState<TreeNode[]>([]);
  const [links, setLinks] = useState<TreeLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [selectedNode, setSelectedNode] = useState<SelectedNodeInfo | null>(null);
  const [hoveredNode, setHoveredNode] = useState<HoverState | null>(null);
  const [isMenuFading, setIsMenuFading] = useState(false);

  // Fetch workspace members and their relationships
  useEffect(() => {
    const fetchWorkspaceMembers = async () => {
      try {
        if (!session?.user?.email) {
          console.error('No user session');
          return;
        }

        const workspaceResponse = await fetch('/api/workspaces');
        const workspaceData = await workspaceResponse.json();
        const workspace = workspaceData.workspaces?.[0]?.workspaceId;

        if (!workspaceData.success || !workspace) {
          if (!workspaceData.success) {
            console.error('Failed to fetch workspace data:', workspaceData.error);
          }
          setNodes([]);
          setLinks([]);
          setIsLoading(false);
          return;
        }

        const currentMember = workspace.members?.find((member: any) =>
          member?.userId?.email === session.user?.email
        );
        const currentUser = currentMember?.userId;
        setCurrentUserId(currentUser?.id || currentUser?._id || '');

        // Create nodes from workspace members
        const treeNodes: TreeNode[] = workspace.members
          .filter((member: any) => member && (member.userId || member)) // Filter out null/undefined members
          .map((member: any) => {
            try {
              // Safely extract user data with fallbacks
              const userData = typeof member.userId === 'object' ? member.userId : member;
              if (!userData) return null;

              // Safely process family connections with null checks
              const memberRelationships = (userData.familyConnections || [])
                .filter((conn: any) => conn && conn.relatedUserId) // Filter out invalid connections
                .map((conn: any) => {
                  try {
                    const relatedUserId = conn.relatedUserId._id || conn.relatedUserId;
                    return {
                      relatedUserId: relatedUserId || '',
                      relationship: conn.relationship || 'Unknown',
                      confirmed: !!conn.confirmed
                    };
                  } catch (error) {
                    console.warn('Error processing relationship:', error);
                    return null;
                  }
                })
                .filter(Boolean); // Remove any null relationships

              return {
                id: userData._id || userData.id || 'unknown',
                name: userData.name || 'Unknown Member',
                email: userData.email || '',
                profileImage: userData.profileImage || null,
                familyRole: userData.familyRole || 'Member',
                relationships: memberRelationships || [],
                x: 0,
                y: 0
              };
            } catch (error) {
              console.warn('Error processing member:', error);
              return null;
            }
          })
          .filter(Boolean); // Remove any null nodes

        // Add current user to the nodes if not already present and has valid data
        if (currentUser?.id && !treeNodes.find(node => node.id === currentUser.id)) {
          treeNodes.push({
            id: currentUser.id,
            name: currentUser.name || 'Current User',
            email: currentUser.email || '',
            profileImage: currentUser.profileImage || null,
            familyRole: currentUser.familyRole || 'Member',
            relationships: (currentUser.familyConnections || [])
              .filter((conn: any) => conn && conn.relatedUserId)
              .map((conn: any) => ({
                relatedUserId: conn.relatedUserId._id || conn.relatedUserId || '',
                relationship: conn.relationship || 'Unknown',
                confirmed: !!conn.confirmed
              })),
            x: 0,
            y: 0
          });
        }

        console.log('Final tree nodes with details:', treeNodes);

        // Create links only for parent-child relationships with null checks
        const treeLinks: TreeLink[] = [];
        treeNodes.forEach(node => {
          if (!node.relationships) return;

          node.relationships.forEach(rel => {
            if (!rel || !rel.relatedUserId) return;

            // Only create links for parent-child relationships
            const relType = (rel.relationship || '').toLowerCase();
            const isParentChildRel = ['mother', 'father', 'son', 'daughter', 'parent', 'child'].includes(relType);
            
            // Check if the related user exists in our nodes
            const relatedUserExists = treeNodes.some(n => n.id === rel.relatedUserId);
            
            if (isParentChildRel && relatedUserExists) {
              const existingLink = treeLinks.find(link => 
                (link.source === node.id && link.target === rel.relatedUserId) ||
                (link.source === rel.relatedUserId && link.target === node.id)
              );
              
              if (!existingLink) {
                treeLinks.push({
                  source: node.id,
                  target: rel.relatedUserId,
                  type: rel.relationship
                });
              }
            }
          });
        });

        // Filter out any invalid links before setting state
        const validLinks = filterValidLinks(treeNodes, treeLinks);
        
        setNodes(treeNodes);
        setLinks(validLinks);
        setIsLoading(false);

      } catch (error) {
        console.error('Error fetching data:', error);
        setIsLoading(false);
      }
    };

    fetchWorkspaceMembers();
    window.addEventListener('kinnected-workspace-created', fetchWorkspaceMembers);
    return () => window.removeEventListener('kinnected-workspace-created', fetchWorkspaceMembers);
  }, [session]);

  useEffect(() => {
    if (!svgRef.current || isLoading || nodes.length === 0) {
      console.log('Early return conditions:', {
        noSvgRef: !svgRef.current,
        isLoading,
        noNodes: nodes.length === 0,
        nodeCount: nodes.length
      });
      return;
    }

    console.log('Starting D3 visualization with:', {
      nodes,
      links
    });

    // Clear any existing SVG content
    d3.select(svgRef.current).selectAll('*').remove();

    // Set up the SVG with a viewBox for better scaling
    const width = 2000;  // Increased canvas size
    const height = 1600;
    const svg = d3.select(svgRef.current)
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', [-width / 2, -height / 2, width, height])
      .style('background-color', 'rgba(255, 255, 255, 0.02)');

    // Create a container group for zoom/pan behavior
    const g = svg.append('g')
      .attr('class', 'container');

    // Add zoom behavior with smooth transitions
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom)
      .call(zoom.transform, d3.zoomIdentity);  // Reset zoom on init

    // Filter links again before creating the visualization
    const validLinks = filterValidLinks(nodes, links);

    // Create a force simulation with improved forces
    const simulation = d3.forceSimulation<TreeNode>(nodes)
      .alphaMin(0.001)
      .alphaDecay(0.02)
      .velocityDecay(0.3)
      .force('link', d3.forceLink<TreeNode, TreeLink>(validLinks)
        .id(d => d.id)
        .distance(d => {
          try {
            const type = (d as any).type?.toLowerCase() || 'unknown';
            if (['spouse', 'husband', 'wife'].includes(type)) return 150;
            if (['brother', 'sister', 'sibling'].includes(type)) return 200;
            return 180;
          } catch (error) {
            console.error('Error in distance calculation:', error);
            return 180; // Default distance on error
          }
        })
        .strength(0.7))
      .force('charge', d3.forceManyBody()
        .strength((d: SimulationNodeDatum) => ((d as unknown) as TreeNode).id === currentUserId ? -1000 : -500)
        .theta(0.8)
        .distanceMax(800))
      .force('collision', d3.forceCollide()
        .radius((d: SimulationNodeDatum) => ((d as unknown) as TreeNode).id === currentUserId ? 100 : 80)
        .strength(0.8)
        .iterations(3))
      .force('center', d3.forceCenter(0, 0).strength(0.05))
      .force('x', d3.forceX().strength(0.02))  // Very weak x force
      .force('y', d3.forceY().strength(0.02));  // Very weak y force

    // Draw links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(validLinks)
      .join('line')
      .style('stroke', (d: TreeLink) => {
        const relType = (d as any).type?.toLowerCase() || 'unknown';
        // Parent-child relationships
        if (['mother', 'father', 'son', 'daughter', 'parent', 'child'].includes(relType)) {
          return '#4A90E2';
        }
        // Spouse relationships
        if (['spouse', 'husband', 'wife'].includes(relType)) {
          return '#E24A8D'; // Pink for spouse
        }
        // Sibling relationships
        if (['brother', 'sister', 'sibling'].includes(relType)) {
          return '#50C878'; // Green for siblings
        }
        // Extended family
        if (['uncle', 'aunt', 'nephew', 'niece', 'cousin'].includes(relType)) {
          return '#FFA500'; // Orange for extended family
        }
        // Grandparent/grandchild relationships
        if (['grandfather', 'grandmother', 'grandson', 'granddaughter'].includes(relType)) {
          return '#9370DB'; // Purple for grandparent/grandchild
        }
        return '#999';
      })
      .style('stroke-width', 2)
      .style('stroke-opacity', 0.6);

    console.log('Creating nodes...');

    // Create node groups with hover handlers
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .on('mouseover', function(event: MouseEvent, d: TreeNode) {
        handleNodeHover(event, d);
      })
      .on('mouseout', function(event: MouseEvent) {
        // Only trigger leave if we're not moving to the menu
        const relatedTarget = event.relatedTarget as HTMLElement;
        if (!relatedTarget?.closest('.node-menu-trigger')) {
          handleNodeLeave();
        }
      });

    // Add circles for nodes
    node.append('circle')
      .attr('r', (d: any) => {
        // Make current user's node bigger
        return d.id === currentUserId ? 50 : 50;
      })
      .style('fill', 'white')
      .style('stroke', (d: any) => d.id === currentUserId ? '#4A90E2' : '#3B35C3')
      .style('stroke-width', (d: any) => d.id === currentUserId ? 3 : 2)
      .style('opacity', 0.9);

    // Add profile images with improved clipping
    const defs = svg.append('defs');
    
    nodes.forEach((d: any) => {
      const clipPath = defs.append('clipPath')
        .attr('id', `clip-${d.id}`);
      
      clipPath.append('circle')
        .attr('r', d.id === currentUserId ? 45 : 35);
    });

    node.append('image')
      .attr('xlink:href', (d: any) => {
        if (d.profileImage) return d.profileImage;
        const emoji = getRandomEmoji(d.id);
        return emojiToImageUrl(emoji);
      })
      .attr('x', (d: any) => d.id === currentUserId ? -45 : -35)
      .attr('y', (d: any) => d.id === currentUserId ? -45 : -35)
      .attr('width', (d: any) => d.id === currentUserId ? 90 : 70)
      .attr('height', (d: any) => d.id === currentUserId ? 90 : 70)
      .attr('clip-path', (d: any) => `url(#clip-${d.id})`);

    // Add name labels
    node.append('text')
      .attr('dy', 60)
      .attr('text-anchor', 'middle')
      .style('fill', '#4a5568')
      .style('font-size', '14px')
      .style('font-weight', '500')
      .text((d: any) => d.name);

    console.log('Setting up simulation tick...');

    // Update force simulation tick function
    simulation.on('tick', () => {
      // Smooth boundary constraints with elastic boundaries
      nodes.forEach(node => {
        const damping = 0.9; // Damping factor for elastic boundaries
        const margin = 150;
        
        // X-axis boundaries with damping
        if (node.x && Math.abs(node.x) > width/2 - margin) {
          node.x *= damping;
          if (node.vx) node.vx *= -damping;
        }
        
        // Y-axis boundaries with damping
        if (node.y && Math.abs(node.y) > height/2 - margin) {
          node.y *= damping;
          if (node.vy) node.vy *= -damping;
        }
      });

      link
        .attr('x1', (d: any) => d.source.x || 0)
        .attr('y1', (d: any) => d.source.y || 0)
        .attr('x2', (d: any) => d.target.x || 0)
        .attr('y2', (d: any) => d.target.y || 0);

      node.attr('transform', (d: any) => `translate(${d.x || 0},${d.y || 0})`);
    });

    // Enhanced drag functions
    function dragstarted(event: d3.D3DragEvent<SVGGElement, TreeNode, any>) {
      if (!event.active) {
        simulation
          .alphaTarget(0.3)
          .velocityDecay(0.4)
          .restart();
      }
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
      d3.select(event.sourceEvent.target.closest('.node'))
        .style('cursor', 'grabbing')
        .raise(); // Bring dragged node to front
    }

    function dragged(event: d3.D3DragEvent<SVGGElement, TreeNode, any>) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;

      // Enhanced connected nodes movement
      const connectedNodes = new Set<TreeNode>();
      const processedNodes = new Set<TreeNode>();
      
      // Recursive function to find connected nodes up to 2 levels deep
      function findConnectedNodes(node: TreeNode, depth: number) {
        if (depth > 2 || processedNodes.has(node)) return;
        processedNodes.add(node);
        
        links.forEach(link => {
          const source = link.source as TreeNode;
          const target = link.target as TreeNode;
          
          if (source === node && !processedNodes.has(target)) {
            connectedNodes.add(target);
            findConnectedNodes(target, depth + 1);
          } else if (target === node && !processedNodes.has(source)) {
            connectedNodes.add(source);
            findConnectedNodes(source, depth + 1);
          }
        });
      }

      findConnectedNodes(event.subject, 0);

      // Update connected nodes with smooth following
      connectedNodes.forEach(node => {
        const dx = (event.subject.x || 0) - (node.x || 0);
        const dy = (event.subject.y || 0) - (node.y || 0);
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Calculate force based on distance
        const strength = Math.min(1, Math.max(0.1, 1 - distance / 500));
        
        if (!node.fx && !node.fy) {  // Only affect unfixed nodes
          node.vx = (node.vx || 0) + dx * strength * 0.05;
          node.vy = (node.vy || 0) + dy * strength * 0.05;
        }
      });

      simulation.alpha(0.5).restart();
    }

    function dragended(event: d3.D3DragEvent<SVGGElement, TreeNode, any>) {
      if (!event.active) {
        simulation
          .alphaTarget(0)
          .velocityDecay(0.3)
          .restart();
      }
      event.subject.fx = null;
      event.subject.fy = null;

      // Smooth reset of connected nodes
      links.forEach(link => {
        const source = link.source as TreeNode;
        const target = link.target as TreeNode;
        [source, target].forEach(node => {
          if (node && node !== event.subject) {
            node.vx = (node.vx || 0) * 0.5;  // Gradual velocity reduction
            node.vy = (node.vy || 0) * 0.5;
          }
        });
      });

      d3.select(event.sourceEvent.target.closest('.node'))
        .style('cursor', 'grab');
    }

    // Apply enhanced drag behavior
    node.call(d3.drag<any, TreeNode>()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended) as any);

    // Initial simulation heating
    simulation.alpha(1).restart();

    return () => {
      simulation.stop();
    };
  }, [nodes, links, isLoading]);

  // Update click handler
  const handleMenuClick = async (event: React.MouseEvent, nodeId: string) => {
    event.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    
    const x = hoveredNode?.x || 0;
    const y = hoveredNode?.y || 0;

    // Only fetch if we don't have the details yet
    if (!node.userDetails && node.email) {
      try {
        const response = await fetch(`/api/users/email/${node.email}`);
        const data = await response.json();
        
        if (data.success) {
          // Update the node with full user details
          const updatedNode = {
            ...node,
            userDetails: {
              id: data.user.id,
              name: data.user.name,
              email: data.user.email,
              profileImage: data.user.profileImage,
              familyRole: data.user.familyRole,
              gender: data.user.gender,
              occupation: data.user.occupation,
              location: data.user.location,
              birthDay: data.user.birthDay,
              maritalStatus: data.user.maritalStatus,
              bio: data.user.bio,
              phoneNumber: data.user.phoneNumber
            }
          };

          // Update nodes array with the new data
          setNodes(prevNodes => 
            prevNodes.map(n => n.id === nodeId ? updatedNode : n)
          );

          // Set as selected node
          setSelectedNode({ node: updatedNode, x, y });
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
        // Still show the node even if details fetch fails
        setSelectedNode({ node, x, y });
      }
    } else {
      // If we already have the details, just set as selected
      setSelectedNode(prev => prev?.node.id === nodeId ? null : { node, x, y });
    }
  };

  // Add click handler to close menu when clicking outside
  const handleBackgroundClick = () => {
    setSelectedNode(null);
  };

  // Update hover handlers
  const handleNodeHover = (event: MouseEvent, d: TreeNode) => {
    // Clear any existing timer
    if (hoveredNode?.timer) {
      clearTimeout(hoveredNode.timer);
    }
    
    const svg = svgRef.current;
    if (!svg) return;
    
    const rect = svg.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    setIsMenuFading(false);
    setHoveredNode({ nodeId: d.id, x, y, timer: undefined });
  };

  const handleNodeLeave = () => {
    // Only start fade if we're not already fading
    if (!isMenuFading && hoveredNode) {
      setIsMenuFading(true);
      
      // Set a timer to actually remove the node after animation
      const timer = setTimeout(() => {
        setHoveredNode(null);
        setIsMenuFading(false);
      }, 300); // Shorter delay for better UX

      setHoveredNode(prev => prev ? { ...prev, timer } : null);
    }
  };

  const handleMenuEnter = () => {
    if (hoveredNode?.timer) {
      clearTimeout(hoveredNode.timer);
      setIsMenuFading(false);
    }
  };

  const handleMenuLeave = () => {
    const timer = setTimeout(() => {
      setHoveredNode(null);
      setIsMenuFading(false);
    }, 300); // Shorter delay when leaving menu

    setHoveredNode(prev => prev ? { ...prev, timer } : null);
    setIsMenuFading(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (nodes.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-zinc-500">
        Create a family workspace to see your tree.
      </div>
    );
  }

  return (
    <div className={`${className} relative w-full h-full min-h-[600px] border border-gray-200`} onClick={handleBackgroundClick}>
      <svg ref={svgRef} className="w-full h-full absolute inset-0"></svg>
      
      {/* Menu Trigger with fade animation */}
      {hoveredNode && !selectedNode && (
        <div 
          className={`absolute z-50 node-menu-trigger transition-opacity duration-300 ${isMenuFading ? 'opacity-0' : 'opacity-100'}`}
          style={{ 
            left: `${hoveredNode.x + 30}px`, 
            top: `${hoveredNode.y - 10}px`
          }}
          onMouseEnter={handleMenuEnter}
          onMouseLeave={handleMenuLeave}
        >
          <div className="flex flex-col gap-2">
            <button
              onClick={(e) => {
                // Clear any fade timer when clicking
                if (hoveredNode.timer) {
                  clearTimeout(hoveredNode.timer);
                }
                handleMenuClick(e, hoveredNode.nodeId);
              }}
              className="bg-white rounded-full p-1 shadow-lg hover:bg-gray-50 transition-all duration-200 border border-gray-200 flex items-center justify-center w-8 h-8"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="currentColor" 
                className="w-4 h-4 text-gray-600"
              >
                <path d="M4 12a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm6 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm8-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>
              </svg>
            </button>
            <a
              href={`/profile/${hoveredNode.nodeId}`}
              className="bg-white rounded-lg py-1 px-3 shadow-lg hover:bg-gray-50 transition-all duration-200 border border-gray-200 text-sm text-gray-700 whitespace-nowrap flex items-center gap-2"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="currentColor" 
                className="w-4 h-4"
              >
                <path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              View Profile
            </a>
          </div>
        </div>
      )}
      
      {/* Info Panel - existing code */}
      {selectedNode && (
        <div 
          className="absolute bg-white rounded-lg shadow-xl border border-gray-200 p-4 w-64 z-50 transform -translate-y-1/2"
          style={{ 
            left: `${selectedNode.x + 50}px`,
            top: `${selectedNode.y}px`
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <img 
                src={selectedNode.node.profileImage || emojiToImageUrl(getRandomEmoji(selectedNode.node.id))} 
                alt={selectedNode.node.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h3 className="font-semibold text-gray-900">{selectedNode.node.name}</h3>
                <p className="text-sm text-gray-500">{selectedNode.node.familyRole}</p>
              </div>
            </div>
            <button 
              onClick={() => setSelectedNode(null)}
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          
          <div className="space-y-3">
            {!selectedNode.node.userDetails ? (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
              </div>
            ) : (
              <>
                <div className="flex items-center text-sm">
                  <span className="w-24 text-gray-500">Gender</span>
                  <span className="text-gray-900">{selectedNode.node.userDetails.gender || 'Not specified'}</span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="w-24 text-gray-500">Occupation</span>
                  <span className="text-gray-900">{selectedNode.node.userDetails.occupation || 'Not specified'}</span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="w-24 text-gray-500">Location</span>
                  <span className="text-gray-900">{selectedNode.node.userDetails.location || 'Not specified'}</span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="w-24 text-gray-500">Birthday</span>
                  <span className="text-gray-900">
                    {selectedNode.node.userDetails.birthDay 
                      ? new Date(selectedNode.node.userDetails.birthDay).toLocaleDateString()
                      : 'Not specified'}
                  </span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="w-24 text-gray-500">Status</span>
                  <span className="text-gray-900">{selectedNode.node.userDetails.maritalStatus || 'Not specified'}</span>
                </div>
              </>
            )}
            
            {/* Relationship Status */}
            <div className="pt-2 mt-2 border-t border-gray-100">
              <p className="text-sm text-gray-500 mb-2">Family Connections:</p>
              <div className="space-y-1 text-black">
                {selectedNode.node.relationships
                  .filter((rel, index, self) => {
                    // Create a unique key for each relationship
                    const key = `${rel.relatedUserId}-${rel.relationship}`;
                    // Keep only the first occurrence of each unique relationship
                    return index === self.findIndex(r => 
                      `${r.relatedUserId}-${r.relationship}` === key
                    );
                  })
                  .map(rel => {
                    const relatedUser = nodes.find(n => n.id === rel.relatedUserId);
                    const key = `${rel.relatedUserId}-${rel.relationship}-${relatedUser?.name}`;
                    
                    return (
                      <div key={key} className="text-sm flex items-center space-x-2">
                        <span className={`w-2 h-2 rounded-full ${rel.confirmed ? 'bg-green-400' : 'bg-yellow-400'}`}></span>
                        <span>{rel.relationship} to {relatedUser?.name || 'Unknown'}</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 