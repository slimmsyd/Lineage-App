// import * as d3 from 'd3';

// interface TreeNode {
//   id: string;
//   x?: number;
//   y?: number;
//   relationships: Array<{
//     relatedUserId: string;
//     relationship: string;
//     confirmed: boolean;
//   }>;
// }

// interface TreeLink {
//   source: string;
//   target: string;
//   type: string;
// }

// self.onmessage = (event) => {
//   const { nodes, links, width, height } = event.data;
  
//   // Create hierarchical layout
//   const stratify = d3.stratify<TreeNode>()
//     .id(d => d.id)
//     .parentId(d => {
//       const parentRel = d.relationships.find(r => r.relationship === 'child');
//       return parentRel ? parentRel.relatedUserId : null;
//     });

//   try {
//     const root = stratify(nodes);
//     const treeLayout = d3.tree<TreeNode>()
//       .size([width * 0.95, height * 0.95])
//       .separation((a, b) => {
//         const depth = a.depth || 0;
//         const baseSeparation = a.parent === b.parent ? 3 : 4;
//         return baseSeparation * (1 + depth * 0.2);
//       });

//     const hierarchyData = treeLayout(root);
//     const nodePositions = new Map();

//     // Store initial positions from tree layout
//     hierarchyData.descendants().forEach(d => {
//       nodePositions.set(d.data.id, { 
//         x: d.x * 1.2,
//         y: d.y * 1.1
//       });
//     });

//     // Create force simulation
//     const simulation = d3.forceSimulation<any>(nodes)
//       .force('link', d3.forceLink(links)
//         .id((d: any) => d.id)
//         .distance(d => {
//           const sourceDepth = getNodeDepth(d.source);
//           const targetDepth = getNodeDepth(d.target);
//           const depthDiff = Math.abs(sourceDepth - targetDepth);
//           return 250 + (depthDiff * 60);
//         })
//         .strength(0.3))
//       .force('charge', d3.forceManyBody()
//         .strength(d => {
//           const childCount = links.filter(l => 
//             l.source.id === d.id || l.target.id === d.id
//           ).length;
//           return -1200 - (childCount * 200);
//         })
//         .distanceMax(800))
//       .force('collision', d3.forceCollide()
//         .radius(100)
//         .strength(0.9)
//         .iterations(3))
//       .force('x', d3.forceX()
//         .strength(0.1)
//         .x(d => {
//           const pos = nodePositions.get(d.id);
//           return pos ? pos.x : 0;
//         }))
//       .force('y', d3.forceY()
//         .strength(0.2)
//         .y(d => {
//           const pos = nodePositions.get(d.id);
//           return pos ? pos.y : 0;
//         }))
//       .force('center', d3.forceCenter(0, 0).strength(0.05))
//       .alphaDecay(0.01)
//       .velocityDecay(0.3);

//     // Helper function to get node depth
//     function getNodeDepth(node: TreeNode): number {
//       let depth = 0;
//       let currentNode = node;
      
//       while (currentNode.relationships.some(r => r.relationship === 'child')) {
//         depth++;
//         const parentRel = currentNode.relationships.find(r => r.relationship === 'child');
//         if (!parentRel) break;
        
//         const parent = nodes.find(n => n.id === parentRel.relatedUserId);
//         if (!parent) break;
        
//         currentNode = parent;
//       }
      
//       return depth;
//     }

//     // Run simulation
//     simulation.on('tick', () => {
//       // Apply boundary constraints
//       nodes.forEach((node: any) => {
//         const padding = 150;
//         node.x = Math.max(-width + padding, Math.min(width - padding, node.x || 0));
//         node.y = Math.max(-height + padding, Math.min(height - padding, node.y || 0));
//       });

//       // Send updated positions
//       self.postMessage({ type: 'tick', nodes });
//     });

//     // Run for a fixed number of iterations
//     const iterations = 300;
//     for (let i = 0; i < iterations; i++) {
//       simulation.tick();
//     }

//     // Send final positions
//     self.postMessage({ type: 'end', nodes });
    
//   } catch (error) {
//     self.postMessage({ type: 'error', error: error.message });
//   }
// }; 