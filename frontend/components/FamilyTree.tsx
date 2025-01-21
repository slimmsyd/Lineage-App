import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { FamilyTreeProps } from '@/types/user';
import { SimulationNodeDatum } from 'd3';
import { useSession } from 'next-auth/react';

interface TreeNode extends SimulationNodeDatum {
  id: string;
  name: string;
  profileImage?: string;
  familyRole?: string;
  relationships: Array<{
    relatedUserId: string;
    relationship: string;
    confirmed: boolean;
  }>;
}

interface TreeLink extends d3.SimulationLinkDatum<TreeNode> {
  type: string;
}

interface PopupState {
  nodeId: string;
  x: number;
  y: number;
}

export function FamilyTree({ currentPage, onNodeClick, className, userProfileImage }: FamilyTreeProps) {
  const { data: session, status } = useSession();
  const svgRef = useRef<SVGSVGElement>(null);
  const [activePopup, setActivePopup] = useState<PopupState | null>(null);
  const [nodes, setNodes] = useState<TreeNode[]>([]);
  const [links, setLinks] = useState<TreeLink[]>([]);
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
        console.log('Current user family connections:', currentUser.familyConnections);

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
          
          // Get all relationships for this member
          const memberRelationships = userData.familyConnections?.map((conn: any) => ({
            relatedUserId: conn.relatedUserId._id || conn.relatedUserId,
            relationship: conn.relationship,
            confirmed: conn.confirmed
          })) || [];

          console.log('Member relationships:', memberRelationships);

          // Add relationship with current user if it exists
          const relationshipToCurrentUser = currentUser.familyConnections?.find(
            (conn: any) => {
              const connId = conn.relatedUserId._id || conn.relatedUserId;
              return connId === userData._id;
            }
          );

          console.log('Relationship to current user:', relationshipToCurrentUser);

          if (relationshipToCurrentUser) {
            memberRelationships.push({
              relatedUserId: currentUser.id,
              relationship: relationshipToCurrentUser.relationship,
              confirmed: relationshipToCurrentUser.confirmed
            });
          }

          const node = {
            id: userData._id,
            name: userData.name || 'Unknown Member',
            profileImage: userData.profileImage,
            familyRole: userData.familyRole || 'Member',
            relationships: memberRelationships,
            x: 0,
            y: 0
          };

          console.log('Created node:', node);
          return node;
        });

        console.log('Final tree nodes:', treeNodes);

        // Add current user to the nodes if not already present
        if (!treeNodes.find(node => node.id === currentUser.id)) {
          treeNodes.push({
            id: currentUser.id,
            name: currentUser.name,
            profileImage: currentUser.profileImage,
            familyRole: currentUser.familyRole || 'Member',
            relationships: currentUser.familyConnections || [],
            x: 0,
            y: 0
          });
        }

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
    const width = 1000;
    const height = 800;
    const svg = d3.select(svgRef.current)
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', [-width / 2, -height / 2, width, height])
      .style('background-color', 'rgba(255, 255, 255, 0.02)');

    // Create a container group for zoom/pan behavior
    const g = svg.append('g')
      .attr('class', 'container')
      .style('transform-origin', 'center center');

    // Add zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 2])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    console.log('Creating force simulation...');

    // Create a force simulation with adjusted forces
    const simulation = d3.forceSimulation<TreeNode>(nodes)
      .force('link', d3.forceLink<TreeNode, TreeLink>(links)
        .id((d) => d.id)
        .distance(150))
      .force('charge', d3.forceManyBody()
        .strength(-300))
      .force('center', d3.forceCenter(0, 0))
      .force('x', d3.forceX(0).strength(0.1))
      .force('y', d3.forceY(0).strength(0.1))
      .force('collision', d3.forceCollide().radius(60));

    // Draw links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .join('line')
      .style('stroke', (d: any) => {
        console.log('Link data:', d);
        const relType = d.type?.toLowerCase() || 'unknown';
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

    // Create node groups
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .each(function(d: any) {
        console.log('Processing node:', d);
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
      .attr('xlink:href', (d: any) => d.profileImage || '/dashboard/avatar.jpeg')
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
      // Constrain nodes within bounds
      nodes.forEach(node => {
        node.x = Math.max(-width/2 + 60, Math.min(width/2 - 60, node.x || 0));
        node.y = Math.max(-height/2 + 60, Math.min(height/2 - 60, node.y || 0));
      });

      link
        .attr('x1', (d: any) => d.source.x || 0)
        .attr('y1', (d: any) => d.source.y || 0)
        .attr('x2', (d: any) => d.target.x || 0)
        .attr('y2', (d: any) => d.target.y || 0);

      node.attr('transform', (d: any) => {
        const x = d.x || 0;
        const y = d.y || 0;
        return `translate(${x},${y})`;
      });
    });

    // Drag functions
    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      const node = event.subject;
      node.fx = node.x;
      node.fy = node.y;
      d3.select(event.sourceEvent.target.closest('.node')).style('cursor', 'grabbing');
    }

    function dragged(event: any) {
      const node = event.subject;
      node.fx = event.x;
      node.fy = event.y;
      
      // Update connected nodes positions
      links.forEach(link => {
        if (link.source === node) {
          // If dragged node is source, update target's position relative to source
          const target = link.target as TreeNode;
          if (!target.fx && !target.fy) {  // Only update if target is not being dragged
            const linkForce = simulation.force('link') as d3.ForceLink<TreeNode, TreeLink>;
            linkForce.initialize(simulation.nodes(), links as any);
          }
        } else if (link.target === node) {
          // If dragged node is target, update source's position relative to target
          const source = link.source as TreeNode;
          if (!source.fx && !source.fy) {  // Only update if source is not being dragged
            const linkForce = simulation.force('link') as d3.ForceLink<TreeNode, TreeLink>;
            linkForce.initialize(simulation.nodes(), links as any );
          }
        }
      });
      
      // Reheat the simulation when dragging
      simulation.alpha(0.3).restart();
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      const node = event.subject;
      node.fx = null;
      node.fy = null;
      d3.select(event.sourceEvent.target.closest('.node')).style('cursor', 'grab');
      
      // Ensure simulation continues briefly after drag to settle positions
      simulation.alpha(0.3).restart();
    }

    node.call(d3.drag<any, any>()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended));

    // Start the simulation
    simulation.alpha(1).restart();

    return () => {
      simulation.stop();
    };
  }, [nodes, links, isLoading]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className={`${className} relative w-full h-full min-h-[600px] border border-gray-200`}>
      <svg ref={svgRef} className="w-full h-full absolute inset-0"></svg>
    </div>
  );
} 