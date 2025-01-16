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
    const fetchWorkspaceMembers = async () => {
      try {
        if (!session?.user?.email) {
          console.error('No user session');
          return;
        }

        console.log('Fetching data for user email:', session.user.email);

        // First get current user's data
        const userResponse = await fetch(`/api/users/email/${session.user.email}`);
        const userData = await userResponse.json();
        
        if (!userData.success) {
          console.error('Failed to fetch user data');
          return;
        }

        const currentUser = userData.user;
        console.log('Current user data:', currentUser);

        // Fetch workspace data
        console.log('Fetching workspace for user ID:', currentUser.id);
        const workspaceResponse = await fetch(`/api/workspaces/user/${currentUser.id}`);
        const workspaceData = await workspaceResponse.json();

        console.log('Workspace response:', workspaceData);

        if (!workspaceData.success) {
          console.error('Failed to fetch workspace data:', workspaceData.error);
          return;
        }

        const workspace = workspaceData.workspace;
        console.log('Workspace data:', workspace);
        console.log('Workspace members:', workspace.members);
        
        // Create nodes from workspace members
        const treeNodes: TreeNode[] = workspace.members.map((member: any) => {
          console.log('Processing member:', member);
          return {
            id: member.userId,
            name: member.name || 'Unknown Member',
            profileImage: member.profileImage,
            familyRole: member.familyRole || 'Member',
            relationships: member.relationships || [],
            x: 0,
            y: 0
          };
        });

        console.log('Created tree nodes:', treeNodes);

        // Create links based on relationships
        const treeLinks: TreeLink[] = [];
        treeNodes.forEach(node => {
          if (node.relationships) {
            console.log(`Processing relationships for node ${node.id}:`, node.relationships);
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
          }
        });

        console.log('Created tree links:', treeLinks);

        setNodes(treeNodes);
        setLinks(treeLinks);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching workspace members:', error);
        setIsLoading(false);
      }
    };

    fetchWorkspaceMembers();
  }, [session]);

  useEffect(() => {
    if (!svgRef.current || isLoading || nodes.length === 0) return;

    // Clear any existing SVG content
    d3.select(svgRef.current).selectAll('*').remove();

    // Set up the SVG with a viewBox for better scaling
    const width = 1000;
    const height = 800;
    const svg = d3.select(svgRef.current)
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', [-width / 2, -height / 2, width, height]);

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

    // Draw links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .join('line')
      .style('stroke', '#999')
      .style('stroke-width', 2);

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
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));

    // Add circles for nodes
    node.append('circle')
      .attr('r', 40)
      .style('fill', 'white')
      .style('stroke', '#3B35C3')
      .style('stroke-width', 2);

    // Add profile images
    node.append('clipPath')
      .attr('id', (d: any) => `clip-${d.id}`)
      .append('circle')
      .attr('r', 35);

    node.append('image')
      .attr('xlink:href', (d: any) => d.profileImage || '/dashboard/avatar.jpeg')
      .attr('x', -35)
      .attr('y', -35)
      .attr('width', 70)
      .attr('height', 70)
      .attr('clip-path', (d: any) => `url(#clip-${d.id})`);

    // Add name labels
    node.append('text')
      .attr('dy', 60)
      .attr('text-anchor', 'middle')
      .style('fill', '#4a5568')
      .style('font-size', '14px')
      .text((d: any) => d.name);

    // Add role labels
    node.append('text')
      .attr('dy', 80)
      .attr('text-anchor', 'middle')
      .style('fill', '#718096')
      .style('font-size', '12px')
      .text((d: any) => d.familyRole);

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
      d3.select(event.sourceEvent.target.parentNode).style('cursor', 'grabbing');
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
      d3.select(event.sourceEvent.target.parentNode).style('cursor', 'pointer');
    }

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
    <div className={className}>
      <svg ref={svgRef} className="w-full h-full"></svg>
    </div>
  );
} 