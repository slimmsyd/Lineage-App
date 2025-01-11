import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { FamilyTreeProps } from '@/types/user';

interface Node {
  id: string;
  name: string;
  birthDate?: string;
  relationship?: string;
}

interface Link {
  source: string;
  target: string;
}

interface PopupState {
  nodeId: string;
  x: number;
  y: number;
}

export function FamilyTree({ currentPage, onNodeClick, className, userProfileImage }: FamilyTreeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activePopup, setActivePopup] = useState<PopupState | null>(null);
  const [nodes, setNodes] = useState<Node[]>([
    { id: 'mom', name: 'Mom' },
    { id: 'dad1', name: 'Dad 1' },
    { id: 'dad2', name: 'Dad 2' },
    { id: 'me', name: 'Me' },
    { id: 'sib1', name: 'Sibling 1' },
    { id: 'sib2', name: 'Sibling 2' },
    { id: 'sib3', name: 'Sibling 3' },
    { id: 'sib4', name: 'Sibling 4' },
  ]);
  
  useEffect(() => {
    if (!svgRef.current) return;

    // Complex family data
    const nodes: Node[] = [
      { id: 'mom', name: 'Mom' },
      { id: 'dad1', name: 'Dad 1' },
      { id: 'dad2', name: 'Dad 2' },
      { id: 'me', name: 'Me' },
      { id: 'sib1', name: 'Sibling 1' },
      { id: 'sib2', name: 'Sibling 2' },
      { id: 'sib3', name: 'Sibling 3' },
      { id: 'sib4', name: 'Sibling 4' },
    ];

    const links: Link[] = [
      // Mom's connections
      { source: 'mom', target: 'me' },
      { source: 'mom', target: 'sib1' },
      { source: 'mom', target: 'sib2' },
      { source: 'mom', target: 'sib3' },
      { source: 'mom', target: 'sib4' },
      
      // Dad 1's connections (you and 2 siblings)
      { source: 'dad1', target: 'me' },
      { source: 'dad1', target: 'sib1' },
      { source: 'dad1', target: 'sib2' },
      
      // Dad 2's connections (2 other siblings)
      { source: 'dad2', target: 'sib3' },
      { source: 'dad2', target: 'sib4' },
    ];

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

    // Enable zoom and pan only on background
    svg.call(zoom as any)
      .on("dblclick.zoom", null);

    // Add a background rect to catch zoom/pan events
    g.append('rect')
      .attr('class', 'background')
      .attr('width', width * 2)
      .attr('height', height * 2)
      .attr('x', -width)
      .attr('y', -height)
      .attr('fill', 'transparent')
      .style('cursor', 'grab');
    
    // Center the view initially
    svg.call(zoom.transform as any, d3.zoomIdentity);

    // Define the arrowhead marker
    g.append("defs").append("marker")
      .attr("id", "arrowhead")
      .attr("viewBox", "-0 -5 10 10")
      .attr("refX", 30)
      .attr("refY", 0)
      .attr("orient", "auto")
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("xoverflow", "visible")
      .append("svg:path")
      .attr("d", "M 0,-5 L 10 ,0 L 0,5")
      .attr("fill", "#999")
      .style("stroke", "none");

    // Create a force simulation with stronger forces
    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(200))
      .force('charge', d3.forceManyBody().strength(-2000))
      .force('center', d3.forceCenter(0, 0))
      .force('collision', d3.forceCollide().radius(80))
      .force('x', d3.forceX().strength(0.1))
      .force('y', d3.forceY().strength(0.1));

    // Draw links with arrows
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .join('line')
      .style('stroke', '#999')
      .style('stroke-width', 2)
      .attr("marker-end", "url(#arrowhead)");

    // Create node groups with modified drag behavior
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

    // Add circular backgrounds for nodes with hover effect
    node.append('circle')
      .attr('r', 25)
      .style('fill', 'white')
      .style('stroke', (d: any) => d.id === currentPage ? '#ff6b6b' : '#3B35C3')
      .style('stroke-width', (d: any) => d.id === currentPage ? 3 : 2)
      .on('mouseover', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .style('stroke-width', (d: any) => d.id === currentPage ? 4 : 3);
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .style('stroke-width', (d: any) => d.id === currentPage ? 3 : 2);
      });

    // Add image patterns
    const defs = svg.append('defs');
    
    nodes.forEach((n) => {
      const imgPattern = defs.append('pattern')
        .attr('id', `avatar-${n.id}`)
        .attr('height', 1)
        .attr('width', 1)
        .attr('patternUnits', 'objectBoundingBox');

      imgPattern.append('image')
        .attr('height', 50)
        .attr('width', 50)
        .attr('preserveAspectRatio', 'xMidYMid slice')
        .attr('xlink:href', n.id === 'me' ? '/dashboard/avatar.jpeg' : '');
    });

    // Update the node fill colors based on relationship
    node.append('circle')
      .attr('r', 24)
      .style('fill', function(d: any) {
        if (d.id === 'me') return `url(#avatar-${d.id})`;
        if (d.id === 'mom') return '#FFB6C1';
        if (d.id.startsWith('dad')) return '#ADD8E6';
        return '#F0EFFF';
      });

    // Add labels
    node.append('text')
      .text((d: any) => d.name)
      .attr('dy', 40)
      .style('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', '#3B35C3')
      .style('font-weight', 'bold');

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

    // Add three dots icon group
    node.append('g')
      .attr('class', 'more-options')
      .style('opacity', 0)
      .style('cursor', 'pointer')
      .attr('transform', 'translate(35, -10)')
      .on('click', (event, d: any) => {
        event.stopPropagation();
        setActivePopup({ 
          nodeId: d.id, 
          x: d.x,
          y: d.y
        });
      })
      .call(g => {
        // Make dots bigger and more spaced
        const dotsSpacing = 6;
        [-dotsSpacing, 0, dotsSpacing].forEach(offset => {
          g.append('circle')
            .attr('cx', 0)
            .attr('cy', offset)
            .attr('r', 2.5)
            .attr('fill', '#666');
        });
      });

    // Add hover behavior for the node group
    node.on('mouseover', function() {
        d3.select(this).select('.more-options')
          .transition()
          .duration(200)
          .style('opacity', 1);
      })
      .on('mouseout', function() {
        d3.select(this).select('.more-options')
          .transition()
          .duration(200)
          .style('opacity', 0);
      });

    return () => {
      simulation.stop();
    };
  }, [currentPage, onNodeClick, activePopup]);

  // Add click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (activePopup && !(event.target as HTMLElement)?.closest('.popup-menu')) {
        setActivePopup(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [activePopup]);

  // Replace the existing popup div with a D3 popup
  useEffect(() => {
    if (!svgRef.current || !activePopup) return;

    // Remove any existing popups
    d3.select(svgRef.current).selectAll('.popup-group').remove();

    const popupGroup = d3.select(svgRef.current)
      .select('g') // Select the main container group
      .append('g')
      .attr('class', 'popup-group')
      .attr('transform', `translate(${activePopup.x + 40},${activePopup.y - 20})`);

    // Add popup background with increased height
    popupGroup.append('rect')
      .attr('class', 'popup-background')
      .attr('rx', 8)
      .attr('ry', 8)
      .attr('width', 200)
      .attr('height', 120)  // Increased height to accommodate more content
      .attr('fill', 'white')
      .attr('stroke', '#ddd')
      .attr('stroke-width', 1);

    // Add popup content with proper spacing
    popupGroup.append('text')
      .attr('x', 10)
      .attr('y', 20)
      .attr('class', 'popup-title')
      .style('font-weight', 'bold')
      .style('font-size', '14px')
      .text(nodes.find(n => n.id === activePopup.nodeId)?.name || '');

    // Split relationship info into separate lines
    const relationshipInfo = getRelationship(activePopup.nodeId).split('\n');
    
    relationshipInfo.forEach((info, index) => {
      popupGroup.append('text')
        .attr('x', 10)
        .attr('y', 45 + (index * 20))  // Space each line 20px apart
        .attr('class', 'popup-info')
        .style('font-size', '12px')
        .text(info);
    });

    return () => {
      d3.select(svgRef.current).selectAll('.popup-group').remove();
    };
  }, [activePopup, nodes]);

  return (
    <div className={className} style={{ position: 'relative' }}>
      <svg 
        ref={svgRef} 
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}

// Helper function to determine relationship and additional details
function getRelationship(nodeId: string): string {
  // For now, we only have data for 'me'
  if (nodeId === 'me') {
    return [
      'Self',
      'Birthday: 2023-01-01',
      'Location: Charleston, SC',
      'Recent: Added 50+ family photos'
    ].join('\n');
  }

  // Default relationships with placeholder data
  const relationships: { [key: string]: string } = {
    'mom': ['Mother', 'Birthday: --', 'Location: --', 'Recent: --'].join('\n'),
    'dad1': ['Father', 'Birthday: --', 'Location: --', 'Recent: --'].join('\n'),
    'dad2': ['Step-father', 'Birthday: --', 'Location: --', 'Recent: --'].join('\n'),
    'sib1': ['Sibling', 'Birthday: --', 'Location: --', 'Recent: --'].join('\n'),
    'sib2': ['Sibling', 'Birthday: --', 'Location: --', 'Recent: --'].join('\n'),
    'sib3': ['Sibling', 'Birthday: --', 'Location: --', 'Recent: --'].join('\n'),
    'sib4': ['Sibling', 'Birthday: --', 'Location: --', 'Recent: --'].join('\n'),
  };

  return relationships[nodeId] || ['Unknown', 'Birthday: --', 'Location: --', 'Recent: --'].join('\n');
} 