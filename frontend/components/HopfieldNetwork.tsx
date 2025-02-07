import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface Node {
    id: number;
    state: number; // 1 or -1
    x: number;
    y: number;
}

interface Link {
    source: number;
    target: number;
    weight: number;
}

const HopfieldNetwork = () => {
    const svgRef = useRef<SVGSVGElement>(null);
    const animationRef = useRef<number>();

    useEffect(() => {
        if (!svgRef.current) return;

        // Clear any existing visualization
        d3.select(svgRef.current).selectAll("*").remove();

        // Setup dimensions
        const width = 600;
        const height = 400;
        const radius = 20;

        // Create nodes (8 nodes in a circular layout)
        const nodes: Node[] = Array.from({ length: 8 }, (_, i) => ({
            id: i,
            state: Math.random() > 0.5 ? 1 : -1,
            x: width/2 + 150 * Math.cos(i * 2 * Math.PI / 8),
            y: height/2 + 150 * Math.sin(i * 2 * Math.PI / 8)
        }));

        // Create links with animated weights
        const links: Link[] = [];
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                links.push({
                    source: i,
                    target: j,
                    weight: Math.random() * 2 - 1
                });
            }
        }

        // Create SVG
        const svg = d3.select(svgRef.current)
            .attr('width', width)
            .attr('height', height);

        // Add links
        const link = svg.selectAll('.link')
            .data(links)
            .enter()
            .append('line')
            .attr('class', 'link')
            .attr('x1', d => nodes[d.source].x)
            .attr('y1', d => nodes[d.source].y)
            .attr('x2', d => nodes[d.target].x)
            .attr('y2', d => nodes[d.target].y)
            .style('stroke', d => d.weight > 0 ? '#4CAF50' : '#F44336')
            .style('stroke-width', d => Math.abs(d.weight) * 2)
            .style('opacity', 0.6);

        // Add nodes with pulsing animation
        const node = svg.selectAll('.node')
            .data(nodes)
            .enter()
            .append('g')
            .attr('class', 'node')
            .attr('transform', d => `translate(${d.x},${d.y})`);

        // Add circles for nodes with glow effect
        node.append('circle')
            .attr('r', radius)
            .style('fill', d => d.state === 1 ? '#2196F3' : '#FFC107')
            .style('stroke', '#fff')
            .style('stroke-width', 2)
            .style('filter', 'url(#glow)')
            .on('click', function(event, d) {
                d.state *= -1;
                d3.select(this).style('fill', d.state === 1 ? '#2196F3' : '#FFC107');
            });

        // Add glow filter
        const defs = svg.append('defs');
        const filter = defs.append('filter')
            .attr('id', 'glow');
        filter.append('feGaussianBlur')
            .attr('stdDeviation', '3')
            .attr('result', 'coloredBlur');
        const feMerge = filter.append('feMerge');
        feMerge.append('feMergeNode')
            .attr('in', 'coloredBlur');
        feMerge.append('feMergeNode')
            .attr('in', 'SourceGraphic');

        // Add node labels
        node.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', '.3em')
            .text(d => d.id + 1)
            .style('fill', 'white')
            .style('font-weight', 'bold');

        // Animation function
        const updateNetwork = () => {
            // Update multiple nodes per frame
            for (let i = 0; i < 2; i++) {
                const randomNode = nodes[Math.floor(Math.random() * nodes.length)];
                let sum = 0;
                links.forEach(link => {
                    if (link.source === randomNode.id) {
                        sum += nodes[link.target].state * link.weight;
                    } else if (link.target === randomNode.id) {
                        sum += nodes[link.source].state * link.weight;
                    }
                });
                randomNode.state = sum >= 0 ? 1 : -1;
            }

            // Update visualization with smoother transitions
            node.select('circle')
                .transition()
                .duration(500)
                .style('fill', d => d.state === 1 ? '#2196F3' : '#FFC107');

            // Animate link weights with smoother changes
            links.forEach(link => {
                link.weight += (Math.random() - 0.5) * 0.05; // Reduced rate of change
                link.weight = Math.max(-1, Math.min(1, link.weight));
            });

            link
                .transition()
                .duration(500)
                .style('stroke', d => d.weight > 0 ? '#4CAF50' : '#F44336')
                .style('stroke-width', d => Math.abs(d.weight) * 2)
                .style('opacity', d => 0.3 + Math.abs(d.weight) * 0.7); // Dynamic opacity

            // Add subtle node pulsing
            node.select('circle')
                .transition()
                .duration(1000)
                .attr('r', radius + Math.random() * 2)
                .transition()
                .duration(1000)
                .attr('r', radius);

            animationRef.current = requestAnimationFrame(updateNetwork);
        };

        // Start animation immediately
        updateNetwork();

        // Cleanup
        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, []);

    return (
        <div className="w-full flex justify-center items-center bg-white p-4 rounded-xl shadow-sm">
            <svg ref={svgRef}></svg>
        </div>
    );
};

export default HopfieldNetwork; 