import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { expandEdges, GraphEdge } from "@/lib/relationship-graph";

export const workspaceInclude = {
  members: {
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          profileImage: true,
          familyRole: true,
        },
      },
    },
  },
} as const;

interface WorkspaceUser {
  id: string;
  name: string;
  email: string;
  profileImage: string | null;
  familyRole: string;
}

interface WorkspaceMemberRecord {
  role: string;
  joinedAt: Date;
  user: WorkspaceUser;
}

interface WorkspaceRecord {
  id: string;
  name: string;
  description: string;
  creatorId: string;
  createdAt: Date;
  updatedAt: Date;
  chainEntityId: string | null;
  chainEntityName: string | null;
  chainMetadataTxId: string | null;
  members: WorkspaceMemberRecord[];
}

export function toWorkspaceRecord(workspace: WorkspaceRecord) {
  return {
    _id: workspace.id,
    id: workspace.id,
    name: workspace.name,
    description: workspace.description,
    creatorId: workspace.creatorId,
    createdAt: workspace.createdAt,
    updatedAt: workspace.updatedAt,
    entityId: workspace.chainEntityId,
    entityName: workspace.chainEntityName,
    metadataTxId: workspace.chainMetadataTxId,
    members: workspace.members.map((member) => ({
      role: member.role,
      joinedAt: member.joinedAt,
      userId: {
        _id: member.user.id,
        id: member.user.id,
        name: member.user.name,
        email: member.user.email,
        profileImage: member.user.profileImage,
        familyRole: member.user.familyRole,
        familyConnections: [] as FamilyConnection[],
      },
    })),
  };
}

interface FamilyConnection {
  relatedUserId: string;
  relationship: string;
  confirmed: boolean;
}

export async function toWorkspaceWithFamily(workspace: WorkspaceRecord) {
  const record = toWorkspaceRecord(workspace);
  const [people, stored] = await Promise.all([
    prisma.person.findMany({
      where: { workspaceId: workspace.id },
      select: { id: true, userId: true },
    }),
    prisma.relationship.findMany({
      where: {
        workspaceId: workspace.id,
        isActive: true,
        status: "ACCEPTED",
        type: { in: ["PARENT", "SPOUSE"] },
      },
      select: { fromPersonId: true, toPersonId: true, type: true },
    }),
  ]);

  const personById = new Map(people.map((person) => [person.id, person]));
  const personIdByUser = new Map(
    people.filter((person) => person.userId).map((person) => [person.userId as string, person.id])
  );
  const connectionsByPerson = new Map<string, FamilyConnection[]>();

  function push(personId: string, edge: GraphEdge) {
    const other = personById.get(edge.toId);
    if (!other) {
      return;
    }
    const list = connectionsByPerson.get(personId) ?? [];
    const relationship = edge.type === "PARENT"
      ? "child"
      : edge.type === "CHILD"
        ? "parent"
        : edge.type.toLowerCase();
    list.push({
      relatedUserId: other.userId ?? other.id,
      relationship,
      confirmed: true,
    });
    connectionsByPerson.set(personId, list);
  }

  for (const edge of expandEdges(stored)) {
    push(edge.fromId, edge);
  }

  record.members = record.members.map((member) => {
    const personId = personIdByUser.get(member.userId.id);
    return {
      ...member,
      userId: {
        ...member.userId,
        familyConnections: personId ? connectionsByPerson.get(personId) ?? [] : [],
      },
    };
  });

  return record;
}

export async function findSessionUser() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) {
    return null;
  }

  return prisma.user.findUnique({ where: { email } });
}

export async function findOrCreateSessionUser() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) {
    return null;
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return existing;
  }

  const name = session.user.name?.trim() || email.split("@")[0] || "Member";
  return prisma.user.create({
    data: {
      email,
      name,
      familyRole: "pending",
    },
  });
}

export function optionalChainValue(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}
