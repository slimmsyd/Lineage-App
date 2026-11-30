import { GraphEdge } from "@/lib/relationship-graph";

export interface TreePayloadNode {
  id: string;
  name: string;
  avatar: string | null;
  birthDate: string | null;
  deathDate: string | null;
  userId: string | null;
}

export interface ChartNode {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  relationships: Array<{
    relatedUserId: string;
    relationship: string;
    confirmed: boolean;
  }>;
  x: number;
  y: number;
}

export interface ChartLink {
  source: string;
  target: string;
  type: string;
}

export function buildTreeChart(nodes: TreePayloadNode[], edges: GraphEdge[]) {
  const chartNodes: ChartNode[] = nodes.map((node) => ({
    id: node.id,
    name: node.name,
    email: "",
    profileImage: node.avatar ?? undefined,
    relationships: [],
    x: 0,
    y: 0,
  }));
  const byId = new Map(chartNodes.map((node) => [node.id, node]));
  const seen = new Set<string>();
  const links: ChartLink[] = [];

  for (const edge of edges) {
    if (!byId.has(edge.fromId) || !byId.has(edge.toId)) {
      continue;
    }
    const [left, right] = edge.fromId < edge.toId
      ? [edge.fromId, edge.toId]
      : [edge.toId, edge.fromId];
    const key = `${left}:${right}:${edge.type}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    links.push({
      source: edge.fromId,
      target: edge.toId,
      type: edge.type,
    });
  }

  return { nodes: chartNodes, links };
}
