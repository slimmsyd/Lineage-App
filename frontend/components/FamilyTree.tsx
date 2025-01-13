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
  relationships: {
    type: string;
    userId: string;
  }[];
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

  // Fetch workspace members and their relationships
  useEffect(() => {
    const fetchFamilyMembers = async () => {
      try {
        console.log('Fetching family members...');
        // First get current user's data
        const userResponse = await fetch(`/api/users/email/${session?.user?.email}`);
        const userData = await userResponse.json();
        
        console.log('User data received:', userData);
        
        if (!userData.success) {
          console.error('Failed to fetch user data');
          return;
        }

        const currentUser = userData.user;
        console.log('Current user:', currentUser);

        // Create nodes array with current user, regardless of workspace
        const treeNodes: TreeNode[] = [
          {
            id: currentUser?._id || currentUser?.id,
            name: currentUser.name || 'Unknown',
            profileImage: currentUser.profileImage,
            familyRole: currentUser.familyRole,
            relationships: [],
            x: 0,
            y: 0
          }
        ];

        console.log('Initial current user node:', treeNodes[0]);

        // Only proceed with workspace members if user has workspaces
        if (currentUser.workspaces && currentUser.workspaces.length > 0) {
          const workspace = currentUser.workspaces[0];
          console.log('Selected workspace:', workspace);

          // Update current user's relationships if they exist
          treeNodes[0].relationships = workspace.familyRelations || [];

          // Then get workspace members
          const workspaceId = workspace.workspaceId._id || workspace.workspaceId;
          console.log('Using workspace ID:', workspaceId);
          
          const membersResponse = await fetch(`/api/workspaces/${workspaceId}/members`);
          const membersData = await membersResponse.json();
          
          console.log('Workspace members data:', membersData);

          if (membersData.success && membersData.workspace?.members) {
            membersData.workspace.members.forEach((member: any) => {
              console.log('Processing member:', {
                memberId: member.userId,
                currentUserId: treeNodes[0].id,
                isCurrentUser: member.userId === treeNodes[0].id
              });
              
              if (member.userId !== treeNodes[0].id) {
                const memberWorkspace = member.workspaces?.find(
                  (w: any) => {
                    const wId = w.workspaceId._id || w.workspaceId;
                    return wId.toString() === workspaceId.toString();
                  }
                );
                
                treeNodes.push({
                  id: member.userId,
                  name: member.name || 'Unknown Member',
                  profileImage: member.profileImage,
                  familyRole: member.familyRole,
                  relationships: memberWorkspace?.familyRelations || []
                });
              }
            });
          }
        }

        console.log('All tree nodes:', treeNodes);

        // Create links based on relationships
        const treeLinks: TreeLink[] = [];
        treeNodes.forEach(node => {
          node.relationships.forEach(rel => {
            // Only add the link if both nodes exist
            if (treeNodes.find(n => n.id === rel.userId)) {
              treeLinks.push({
                source: node.id,
                target: rel.userId,
                type: rel.type
              });
            }
          });
        });

        console.log('Created tree links:', treeLinks);

        setNodes(treeNodes);
        setLinks(treeLinks);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching family members:', error);
        setIsLoading(false);
      }
    };

    fetchFamilyMembers();
  }, []);

  useEffect(() => {
    if (!svgRef.current || isLoading) return;

    console.log('Starting D3 visualization with:', {
      nodes: nodes,
      links: links
    });

    if (nodes.length === 0) {
      console.log('No nodes to display');
      return;
    }

    // Clear any existing SVG content
    d3.select(svgRef.current).selectAll('*').remove();

    // Set up the SVG with a viewBox for better scaling
    const width = 1000;
    const height = 800;
    const svg = d3.select(svgRef.current)
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', [-width / 2, -height / 2, width, height]);

    console.log('SVG setup complete');

    // Create a container group for zoom/pan behavior
    const g = svg.append('g');

    // Add zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom as any)
      .on("dblclick.zoom", null);

    // Create a force simulation
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(200))
      .force('charge', d3.forceManyBody().strength(-1000))
      .force('center', d3.forceCenter(0, 0))
      .force('collision', d3.forceCollide().radius(80));

    // If there are no links, add a centering force
    if (links.length === 0) {
      simulation.force('x', d3.forceX(0).strength(0.1))
                .force('y', d3.forceY(0).strength(0.1));
    }

    console.log('Force simulation created');

    // Draw links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .join('line')
      .style('stroke', '#999')
      .style('stroke-width', 2);

    console.log('Links drawn:', links.length);

    // Create node groups
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .on('click', (event, d: any) => {
        if (onNodeClick) {
          onNodeClick(d.id);
        }
      })
      .call(d3.drag<any, any>()
        .on('start', (event) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          event.subject.fx = event.subject.x;
          event.subject.fy = event.subject.y;
          d3.select(event.sourceEvent.target.parentNode).style('cursor', 'grabbing');
        })
        .on('drag', (event) => {
          event.subject.fx = event.x;
          event.subject.fy = event.y;
        })
        .on('end', (event) => {
          if (!event.active) simulation.alphaTarget(0);
          event.subject.fx = null;
          event.subject.fy = null;
          d3.select(event.sourceEvent.target.parentNode).style('cursor', 'pointer');
        }));

    console.log('Nodes created:', nodes.length);

    // Add circular backgrounds
    node.append('circle')
      .attr('r', 25)
      .style('fill', 'white')
      .style('stroke', '#3B35C3')
      .style('stroke-width', 2);

    // Add image patterns
    const defs = svg.append('defs');
    
    nodes.forEach((n) => {
      console.log('Creating pattern for node:', n.id, 'Profile image:', n.profileImage);
      const imgPattern = defs.append('pattern')
        .attr('id', `avatar-${n.id}`)
        .attr('height', 1)
        .attr('width', 1)
        .attr('patternUnits', 'objectBoundingBox');

      imgPattern.append('image')
        .attr('height', 50)
        .attr('width', 50)
        .attr('preserveAspectRatio', 'xMidYMid slice')
        .attr('xlink:href', n.profileImage || '/dashboard/avatar.jpeg');
    });

    // Add profile images
    node.append('circle')
      .attr('r', 24)
      .style('fill', (d: any) => `url(#avatar-${d.id})`);

    // Add labels
    node.append('text')
      .text((d: any) => d.name)
      .attr('dy', 40)
      .style('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', '#3B35C3')
      .style('font-weight', 'bold');

    // Add relationship labels on links
    g.selectAll('.link-label')
      .data(links)
      .join('text')
      .attr('class', 'link-label')
      .attr('dy', -5)
      .append('textPath')
      .attr('href', (d, i) => `#link-${i}`)
      .attr('startOffset', '50%')
      .style('text-anchor', 'middle')
      .style('font-size', '10px')
      .text((d: any) => d.type);

    // Update positions on each tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node
        .attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    console.log('D3 visualization complete');

    return () => {
      simulation.stop();
    };
  }, [nodes, links, isLoading]);

  if (isLoading) {
    return <div>Loading family tree...</div>;
  }

  return (
    <div className={className} style={{ position: 'relative' }}>
      <svg 
        ref={svgRef} 
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
} 