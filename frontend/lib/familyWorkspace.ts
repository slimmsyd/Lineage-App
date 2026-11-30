import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import { prisma } from "@/lib/prisma";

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
        familyConnections: [],
      },
    })),
  };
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
