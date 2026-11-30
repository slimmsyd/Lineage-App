import type { RelationshipType } from "@/generated/prisma/client";

export interface StoredEdge {
  fromPersonId: string;
  toPersonId: string;
  type: RelationshipType;
}

export interface GraphEdge {
  fromId: string;
  toId: string;
  type: "PARENT" | "CHILD" | "SPOUSE" | "SIBLING";
}

type CanonicalWrite =
  | { kind: "PARENT"; parentId: string; childId: string }
  | { kind: "SPOUSE"; fromPersonId: string; toPersonId: string }
  | { kind: "SIBLING"; fromPersonId: string; toPersonId: string };

const PARENT_NICKNAMES = new Set([
  "parent",
  "mother",
  "father",
  "mom",
  "dad",
  "daddy",
]);

const CHILD_NICKNAMES = new Set(["child", "son", "daughter"]);

const SPOUSE_NICKNAMES = new Set(["spouse", "husband", "wife"]);

const SIBLING_NICKNAMES = new Set(["sibling", "brother", "sister", "bro", "sis"]);

export function canonicalWrite(
  fromPersonId: string,
  toPersonId: string,
  rawType: string
): CanonicalWrite | null {
  const type = rawType.trim().toLowerCase();
  if (fromPersonId === toPersonId) {
    return null;
  }

  if (PARENT_NICKNAMES.has(type)) {
    return { kind: "PARENT", parentId: fromPersonId, childId: toPersonId };
  }
  if (CHILD_NICKNAMES.has(type)) {
    return { kind: "PARENT", parentId: toPersonId, childId: fromPersonId };
  }
  if (SPOUSE_NICKNAMES.has(type)) {
    const [from, to] = fromPersonId < toPersonId
      ? [fromPersonId, toPersonId]
      : [toPersonId, fromPersonId];
    return { kind: "SPOUSE", fromPersonId: from, toPersonId: to };
  }
  if (SIBLING_NICKNAMES.has(type)) {
    return { kind: "SIBLING", fromPersonId, toPersonId };
  }
  return null;
}

export function expandEdges(stored: StoredEdge[]): GraphEdge[] {
  const edges: GraphEdge[] = [];
  const childrenByParent = new Map<string, string[]>();

  for (const edge of stored) {
    if (edge.type === "PARENT") {
      edges.push({
        fromId: edge.fromPersonId,
        toId: edge.toPersonId,
        type: "PARENT",
      });
      edges.push({
        fromId: edge.toPersonId,
        toId: edge.fromPersonId,
        type: "CHILD",
      });
      const children = childrenByParent.get(edge.fromPersonId) ?? [];
      children.push(edge.toPersonId);
      childrenByParent.set(edge.fromPersonId, children);
      continue;
    }
    if (edge.type === "SPOUSE") {
      edges.push({
        fromId: edge.fromPersonId,
        toId: edge.toPersonId,
        type: "SPOUSE",
      });
    }
  }

  for (const children of Array.from(childrenByParent.values())) {
    for (let index = 0; index < children.length; index += 1) {
      for (let next = index + 1; next < children.length; next += 1) {
        edges.push({
          fromId: children[index],
          toId: children[next],
          type: "SIBLING",
        });
      }
    }
  }

  return edges;
}
