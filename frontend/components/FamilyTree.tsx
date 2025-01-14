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
        // console.log('Fetching family members...');
        // First get current user's data
        const userResponse = await fetch(`/api/users/email/${session?.user?.email}`);
        const userData = await userResponse.json();
        
        
        if (!userData.success) {
          console.error('Failed to fetch user data');
          return;
        }

        const currentUser = userData.user;

        // Create nodes array with current user, regardless of workspace
        const treeNodes: TreeNode[] = [
          {
            id: 'current-user',
            name: currentUser.name || 'Sydney Sanders',
            profileImage: currentUser.profileImage,
            familyRole: 'Daughter',
            relationships: [
              { type: 'mother', userId: 'mother' },
              { type: 'father', userId: 'father' }
            ],
            x: 0,
            y: 0
          }
        ];

        // Add simulated family members
        const mockFamilyMembers = [
          { id: 'grandmother', name: 'Betty Moultrie', familyRole: 'Grandmother', relationships: [
            { type: 'daughter', userId: 'mother' }
          ]},
          { id: 'mother', name: 'Shawn Small Sanders', familyRole: 'Mother', relationships: [
            { type: 'mother', userId: 'grandmother' },
            { type: 'daughter', userId: 'current-user' },
            { type: 'son', userId: 'rene' },
            { type: 'son', userId: 'tre' },
            { type: 'daughter', userId: 'tieraa' }
          ]},
          { id: 'father', name: 'Bryant Sanders', familyRole: 'Father', relationships: [
            { type: 'daughter', userId: 'current-user' },
            { type: 'son', userId: 'rene' },
            { type: 'son', userId: 'bj' },
            { type: 'son', userId: 'brie' }
          ]},
          { id: 'rene', name: 'Rene Sanders', familyRole: 'Brother', relationships: [
            { type: 'mother', userId: 'mother' },
            { type: 'father', userId: 'father' },
            { type: 'spouse', userId: 'anise' },
            { type: 'son', userId: 'apollo' }
          ]},
          { id: 'bj', name: 'BJ Sanders', familyRole: 'Brother', relationships: [
            { type: 'father', userId: 'father' }
          ]},
          { id: 'brie', name: 'Brie Sanders', familyRole: 'Brother', relationships: [
            { type: 'father', userId: 'father' }
          ]},
          { id: 'anise', name: 'Anise Sanders', familyRole: 'Sister-in-law', relationships: [
            { type: 'spouse', userId: 'rene' },
            { type: 'son', userId: 'apollo' }
          ]},
          { id: 'apollo', name: 'Apollo Sanders', familyRole: 'Nephew', relationships: [
            { type: 'father', userId: 'rene' },
            { type: 'mother', userId: 'anise' }
          ]},
          { id: 'tre', name: 'Tre Smalls', familyRole: 'Brother', relationships: [
            { type: 'mother', userId: 'mother' },
            { type: 'son', userId: 'august' }
          ]},
          { id: 'august', name: 'August Small', familyRole: 'Nephew', relationships: [
            { type: 'father', userId: 'tre' }
          ]},
          { id: 'tieraa', name: 'Tieraa Sanders', familyRole: 'Sister', relationships: [
            { type: 'mother', userId: 'mother' },
            { type: 'spouse', userId: 'jay' }
          ]},
          { id: 'jay', name: 'Jay Harper', familyRole: 'Brother-in-law', relationships: [
            { type: 'spouse', userId: 'tieraa' },
            { type: 'daughter', userId: 'skyy' },
            { type: 'daughter', userId: 'ayya' }
          ]},
          { id: 'skyy', name: 'Skyy Smalls', familyRole: 'Niece', relationships: [
            { type: 'mother', userId: 'tieraa' },
            { type: 'father', userId: 'jay' }
          ]},
          { id: 'ayya', name: 'Ayya Harper', familyRole: 'Niece', relationships: [
            { type: 'mother', userId: 'tieraa' },
            { type: 'father', userId: 'jay' }
          ]}
        ];

        // Add mock family members to the tree nodes
        treeNodes.push(...mockFamilyMembers);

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

    // console.log('Starting D3 visualization with:', {
    //   nodes: nodes,
    //   links: links
    // });

    if (nodes.length === 0) {
      // console.log('No nodes to display');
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

    // console.log('SVG setup complete');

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

    // console.log('Force simulation created');

    // Draw links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .join('line')
      .style('stroke', '#999')
      .style('stroke-width', 2);

    // console.log('Links drawn:', links.length);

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

    // console.log('Nodes created:', nodes.length);

    // Add circular backgrounds
    node.append('circle')
      .attr('r', 25)
      .style('fill', 'white')
      .style('stroke', '#3B35C3')
      .style('stroke-width', 2);

    // Add image patterns
    const defs = svg.append('defs');
    
    nodes.forEach((n) => {
      // console.log('Creating pattern for node:', n.id, 'Profile image:', n.profileImage);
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

    // console.log('D3 visualization complete');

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