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

        // For development/demo purposes - if no nodes, create a mock family tree
        if (nodes.length === 0) {
          // Helper function to generate a unique ID
          const generateId = (() => {
            let counter = 1;
            return () => String(counter++);
          })();

          // Helper function to create a person
          const createPerson = (generation: number, familyName: string, firstName: string): TreeNode => ({
            id: generateId(),
            name: `${firstName} ${familyName}`,
            email: `${firstName.toLowerCase()}.${familyName.toLowerCase()}@example.com`,
            profileImage: '/dashboard/avatar.jpeg',
            familyRole: generation === 0 ? 'ancestor' : 'descendant',
            relationships: [] as Array<{
              relatedUserId: string;
              relationship: string;
              confirmed: boolean;
            }>,
            x: 0,
            y: 0
          });

          // Helper to generate a random number of children (1-2 to keep tree manageable)
          const getRandomChildrenCount = () => Math.floor(Math.random() * 2) + 1;

          // Helper to generate a first name
          const generateFirstName = (isMale: boolean) => {
            const maleNames = ['William', 'James', 'John', 'Robert', 'Michael', 'David', 'Richard', 'Charles', 'Joseph', 'Thomas'];
            const femaleNames = ['Mary', 'Elizabeth', 'Sarah', 'Margaret', 'Patricia', 'Jennifer', 'Linda', 'Barbara', 'Susan', 'Jessica'];
            const names = isMale ? maleNames : femaleNames;
            return names[Math.floor(Math.random() * names.length)];
          };

          const mockFamilyTree: TreeNode[] = [];
          const generations = 10; // Reduced from 10 to 6 generations
          let currentGeneration: string[] = []; // IDs of current generation
          
          // Create first generation (single ancestor)
          const ancestor = createPerson(0, 'Sanders', 'William');
          mockFamilyTree.push(ancestor);
          currentGeneration = [ancestor.id];

          // Generate subsequent generations
          for (let gen = 1; gen < generations; gen++) {
            const nextGeneration: string[] = [];
            
            // For each person in current generation
            currentGeneration.forEach(parentId => {
              // Generate 1-2 children for each parent
              const childrenCount = getRandomChildrenCount();
              
              for (let i = 0; i < childrenCount; i++) {
                const isMale = Math.random() > 0.5;
                const child = createPerson(
                  gen,
                  'Sanders',
                  generateFirstName(isMale)
                );
                
                // Add parent-child relationship
                child.relationships.push({
                  relatedUserId: parentId,
                  relationship: 'child',
                  confirmed: true
                });
                
                // Add child to parent's relationships
                const parent = mockFamilyTree.find(p => p.id === parentId);
                if (parent) {
                  parent.relationships.push({
                    relatedUserId: child.id,
                    relationship: 'parent',
                    confirmed: true
                  });
                }
                
                mockFamilyTree.push(child);
                nextGeneration.push(child.id);
              }
            });
            
            // Remove sibling relationships since we're not visualizing them
            currentGeneration = nextGeneration;
          }

          // Create links for the family tree (only parent-child relationships)
          const mockLinks: TreeLink[] = [];
          mockFamilyTree.forEach(person => {
            person.relationships.forEach(rel => {
              // Only create parent-child links
              const relType = rel.relationship.toLowerCase();
              const isParentChildRel = ['parent', 'child'].includes(relType);
              
              if (isParentChildRel) {
                const existingLink = mockLinks.find(link => 
                  (link.source === person.id && link.target === rel.relatedUserId) ||
                  (link.source === rel.relatedUserId && link.target === person.id)
                );
                
                if (!existingLink) {
                  mockLinks.push({
                    source: person.id,
                    target: rel.relatedUserId,
                    type: rel.relationship
                  });
                }
              }
            });
          });

          console.log(`Generated family tree with ${mockFamilyTree.length} members across ${generations} generations`);
          setNodes(mockFamilyTree);
          setLinks(mockLinks);
          setIsLoading(false);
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
        console.log('Current user DATA:', currentUser);

        // Fetch workspace data
        const workspaceResponse = await fetch(`/api/workspaces/user/${currentUser.id}`);
        const workspaceData = await workspaceResponse.json();

        if (!workspaceData.success) {
          console.error('Failed to fetch workspace data:', workspaceData.error);
          return;
        }

        const workspace = workspaceData.workspace;

        // Create nodes from workspace members
        const treeNodes: TreeNode[] = workspace.members.map((member: any) => {
          const userData = typeof member.userId === 'object' ? member.userId : member;
          
          console.log('Processing member userData:', userData);
          
          // Get all relationships for this member, but avoid duplicates
          const memberRelationships = userData.familyConnections?.map((conn: any) => {
            const relatedUserId = conn.relatedUserId._id || conn.relatedUserId;
            return {
              relatedUserId: relatedUserId,
              relationship: conn.relationship,
              confirmed: conn.confirmed
            };
          }) || [];

          console.log('Member relationships:', memberRelationships);

          const node = {
            id: userData._id,
            name: userData.name || 'Unknown Member',
            email: userData.email,
            profileImage: userData.profileImage,
            familyRole: userData.familyRole || 'Member',
            relationships: memberRelationships,
            x: 0,
            y: 0
          };

          console.log('Created node with details:', node);
          return node;
        });

        // Add current user to the nodes if not already present
        if (!treeNodes.find(node => node.id === currentUser.id)) {
          treeNodes.push({
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            profileImage: currentUser.profileImage,
            familyRole: currentUser.familyRole || 'Member',
            relationships: currentUser.familyConnections || [],
            x: 0,
            y: 0
          });
        }

        console.log('Final tree nodes with details:', treeNodes);

        // Create links only for parent-child relationships
        const treeLinks: TreeLink[] = [];
        treeNodes.forEach(node => {
          if (node.relationships && node.relationships.length > 0) {
            node.relationships.forEach(rel => {
              // Only create links for parent-child relationships
              const relType = rel.relationship.toLowerCase();
              const isParentChildRel = ['mother', 'father', 'son', 'daughter', 'parent', 'child'].includes(relType);
              
              if (isParentChildRel) {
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
          }
        });

        console.log('Tree links:', treeLinks);

        setNodes(treeNodes);
        setLinks(treeLinks);
        setIsLoading(false);

      } catch (error) {
        console.error('Error fetching data:', error);
        setIsLoading(false);
      }
    };

    fetchWorkspaceMembers();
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
    const width = 3000;
    const height = 2400;
    const svg = d3.select(svgRef.current)
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', [-width / 2, -height / 2, width, height])
      .style('background-color', 'rgba(255, 255, 255, 0.02)');

    // Create a container group for zoom/pan behavior with initial transform
    const g = svg.append('g')
      .attr('class', 'container')
      .attr('transform', `translate(${-width/4},${-height/4})`);

    // Add zoom behavior with smooth transitions and bounds
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 2]) // Increased zoom out capability
      .translateExtent([[-width, -height], [width, height]])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom)
      .call(zoom.transform, d3.zoomIdentity.scale(0.5)); // Start zoomed out to see the whole tree

    // Create hierarchical layout
    const stratify = d3.stratify<TreeNode>()
      .id(d => d.id)
      .parentId(d => {
        const parentRel = d.relationships.find(r => r.relationship === 'child');
        return parentRel ? parentRel.relatedUserId : null;
      });

    const root = stratify(nodes);
    const treeLayout = d3.tree<TreeNode>()
      .size([width * 0.95, height * 0.95]) // Use more of the available space
      .separation((a, b) => {
        const depth = a.depth || 0;
        // Increase base separation and make it grow with depth
        const baseSeparation = a.parent === b.parent ? 3 : 4;
        return baseSeparation * (1 + depth * 0.2); // 20% increase per level
      });

    const hierarchyData = treeLayout(root);
    const nodePositions = new Map();

    // Store initial positions from tree layout with better distribution
    hierarchyData.descendants().forEach(d => {
      const depth = d.depth || 0;
      // Scale positions to use full width and height
      nodePositions.set(d.data.id, { 
        x: d.x * 1.2, // Spread horizontally
        y: d.y * 1.1  // Spread vertically
      });
    });

    // Create a force simulation with improved forces for better spread
    const simulation = d3.forceSimulation<TreeNode>(nodes)
      .force('link', d3.forceLink<TreeNode, TreeLink>(links)
        .id(d => d.id)
        .distance(d => {
          const sourceDepth = getNodeDepth(d.source as TreeNode);
          const targetDepth = getNodeDepth(d.target as TreeNode);
          const depthDiff = Math.abs(sourceDepth - targetDepth);
          // Increase base distance for better spread
          return 250 + (depthDiff * 60);
        })
        .strength(0.3))
      .force('charge', d3.forceManyBody()
        .strength(d => {
          const childCount = links.filter(l => 
            ((l.source as TreeNode).id === (d as TreeNode).id) || 
            ((l.target as TreeNode).id === (d as TreeNode).id)
          ).length;
          // Stronger repulsion for better spread
          return -1200 - (childCount * 200);
        })
        .distanceMax(800))
      .force('collision', d3.forceCollide()
        .radius(100)
        .strength(0.9)
        .iterations(3))
      .force('x', d3.forceX()
        .strength(0.1)
        .x(d => {
          const pos = nodePositions.get((d as TreeNode).id);
          return pos ? pos.x : 0;
        }))
      .force('y', d3.forceY()
        .strength(0.2)
        .y(d => {
          const pos = nodePositions.get((d as TreeNode).id);
          return pos ? pos.y : 0;
        }))
      // Add centering force to keep the tree centered
      .force('center', d3.forceCenter(0, 0).strength(0.05))
      .alphaDecay(0.01)
      .velocityDecay(0.3);

    // Helper function to get node depth
    function getNodeDepth(node: TreeNode): number {
      let depth = 0;
      let currentNode = node;
      
      while (currentNode.relationships.some(r => r.relationship === 'child')) {
        depth++;
        const parentRel = currentNode.relationships.find(r => r.relationship === 'child');
        if (!parentRel) break;
        
        const parent = nodes.find(n => n.id === parentRel.relatedUserId);
        if (!parent) break;
        
        currentNode = parent;
      }
      
      return depth;
    }

    // Enhanced drag functions
    function dragstarted(event: d3.D3DragEvent<SVGGElement, TreeNode, any>) {
      if (!event.active) {
        simulation
          .alphaTarget(0.3)
          .restart();
      }
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: d3.D3DragEvent<SVGGElement, TreeNode, any>) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: d3.D3DragEvent<SVGGElement, TreeNode, any>) {
      if (!event.active) {
        simulation
          .alphaTarget(0)
          .restart();
      }
      event.subject.fx = null;
      event.subject.fy = null;
    }

    // Draw links with gradients
    const linkGroup = g.append('g')
      .attr('class', 'links')
      .attr('stroke-opacity', 0.6)
      .selectAll('line')
      .data(links)
      .join('line')
      .style('stroke-width', 2)
      .style('stroke', (d: TreeLink) => {
        const relType = (d as any).type?.toLowerCase() || 'unknown';
        return relType.includes('parent') || relType.includes('child') ? '#4A90E2' : '#999';
      });

    // Create node groups with improved interaction
    const nodeGroup = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .on('mouseover', handleNodeHover)
      .on('mouseout', handleNodeLeave);

    // Add circles for nodes with subtle animation
    nodeGroup.append('circle')
      .attr('r', d => d.id === currentUserId ? 50 : 40)
      .style('fill', 'white')
      .style('stroke', d => d.id === currentUserId ? '#4A90E2' : '#3B35C3')
      .style('stroke-width', d => d.id === currentUserId ? 3 : 2)
      .style('opacity', 0.9)
      .transition()
      .duration(500)
      .ease(d3.easeCubicOut)
      .attr('r', d => d.id === currentUserId ? 50 : 40);

    // Add profile images with improved clipping
    const defs = svg.append('defs');
    
    nodes.forEach((d: any) => {
      const clipPath = defs.append('clipPath')
        .attr('id', `clip-${d.id}`);
      
      clipPath.append('circle')
        .attr('r', d.id === currentUserId ? 45 : 35);
    });

    nodeGroup.append('image')
      .attr('xlink:href', (d: any) => d.profileImage || '/dashboard/avatar.jpeg')
      .attr('x', (d: any) => d.id === currentUserId ? -45 : -35)
      .attr('y', (d: any) => d.id === currentUserId ? -45 : -35)
      .attr('width', (d: any) => d.id === currentUserId ? 90 : 70)
      .attr('height', (d: any) => d.id === currentUserId ? 90 : 70)
      .attr('clip-path', (d: any) => `url(#clip-${d.id})`);

    // Add name labels with better positioning
    nodeGroup.append('text')
      .attr('dy', 60)
      .attr('text-anchor', 'middle')
      .style('fill', '#4a5568')
      .style('font-size', '14px')
      .style('font-weight', '500')
      .text((d: any) => d.name)
      .style('opacity', 0)
      .transition()
      .duration(500)
      .style('opacity', 1);

    // Enhanced drag behavior
    const drag = d3.drag<any, TreeNode>()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended);

    nodeGroup.call(drag);

    // Update simulation tick with improved boundary constraints
    simulation.on('tick', () => {
      nodes.forEach(node => {
        const padding = 150;
        const damping = 0.8;
        
        // Allow nodes to use more of the SVG space
        node.x = Math.max(-width + padding, Math.min(width - padding, node.x || 0));
        node.y = Math.max(-height + padding, Math.min(height - padding, node.y || 0));
        
        if (node.vx) node.vx *= damping;
        if (node.vy) node.vy *= damping;
      });

      linkGroup
        .attr('x1', (d: any) => d.source.x || 0)
        .attr('y1', (d: any) => d.source.y || 0)
        .attr('x2', (d: any) => d.target.x || 0)
        .attr('y2', (d: any) => d.target.y || 0);

      nodeGroup.attr('transform', (d: any) => `translate(${d.x || 0},${d.y || 0})`);
    });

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
    setHoveredNode({ nodeId: d.id, x, y });
  };

  const handleNodeLeave = () => {
    // Only start fade if we're not already fading
    if (!isMenuFading && hoveredNode) {
      setIsMenuFading(true);
      
      // Set a timer to actually remove the node after animation
      const timer = setTimeout(() => {
        setHoveredNode(null);
        setIsMenuFading(false);
      }, 3000); // 3 seconds delay

      setHoveredNode(prev => prev ? { ...prev, timer } : null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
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
          onMouseEnter={() => {
            // Clear fade timer when entering menu
            if (hoveredNode.timer) {
              clearTimeout(hoveredNode.timer);
              setIsMenuFading(false);
            }
          }}
          onMouseLeave={() => {
            // Start fade when leaving menu
            handleNodeLeave();
          }}
        >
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
                src={selectedNode.node.profileImage || '/dashboard/avatar.jpeg'} 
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