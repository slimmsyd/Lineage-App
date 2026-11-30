import { createHash, randomBytes } from "crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { canonicalWrite } from "@/lib/relationship-graph";

const INVITE_DAYS = 7;

export function newInviteToken() {
  return randomBytes(32).toString("base64url");
}

export function hashInviteToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function inviteExpiry() {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + INVITE_DAYS);
  return expiresAt;
}

type Account = {
  id: string;
  email: string;
  name: string;
  avatarPath: string | null;
  birthDay: Date | null;
};

async function linkPerson(
  tx: Prisma.TransactionClient,
  workspaceId: string,
  user: Account
) {
  const email = normalizeEmail(user.email);
  const already = await tx.person.findFirst({
    where: { workspaceId, userId: user.id },
  });
  if (already) {
    return already;
  }

  const unlinked = await tx.person.findFirst({
    where: { workspaceId, userId: null, email },
  });
  if (unlinked) {
    return tx.person.update({
      where: { id: unlinked.id },
      data: { userId: user.id },
    });
  }

  return tx.person.create({
    data: {
      workspaceId,
      userId: user.id,
      email,
      name: user.name,
      avatarPath: user.avatarPath,
      birthDate: user.birthDay,
    },
  });
}

async function rememberRelationship(
  tx: Prisma.TransactionClient,
  workspaceId: string,
  fromPersonId: string,
  toPersonId: string,
  rawType: string | undefined
) {
  if (!rawType) {
    return;
  }
  const write = canonicalWrite(fromPersonId, toPersonId, rawType);
  if (!write || write.kind === "SIBLING") {
    return;
  }
  if (write.kind === "PARENT") {
    await tx.relationship.upsert({
      where: {
        workspaceId_fromPersonId_toPersonId_type: {
          workspaceId,
          fromPersonId: write.parentId,
          toPersonId: write.childId,
          type: "PARENT",
        },
      },
      create: {
        workspaceId,
        fromPersonId: write.parentId,
        toPersonId: write.childId,
        type: "PARENT",
        status: "ACCEPTED",
        isActive: true,
      },
      update: { isActive: true, status: "ACCEPTED" },
    });
    return;
  }
  await tx.relationship.upsert({
    where: {
      workspaceId_fromPersonId_toPersonId_type: {
        workspaceId,
        fromPersonId: write.fromPersonId,
        toPersonId: write.toPersonId,
        type: "SPOUSE",
      },
    },
    create: {
      workspaceId,
      fromPersonId: write.fromPersonId,
      toPersonId: write.toPersonId,
      type: "SPOUSE",
      status: "ACCEPTED",
      isActive: true,
    },
    update: { isActive: true, status: "ACCEPTED" },
  });
}

export async function acceptInvitationForUser(
  where: { id: string } | { tokenHash: string },
  user: Account,
  relationshipToInviter?: string
) {
  const invitation = await prisma.invitation.findUnique({
    where: "id" in where ? { id: where.id } : { token: where.tokenHash },
  });
  if (!invitation) {
    return { ok: false as const, status: 404, error: "Invitation not found" };
  }
  if (normalizeEmail(invitation.email) !== normalizeEmail(user.email)) {
    return { ok: false as const, status: 403, error: "Not authorized to accept this invitation" };
  }
  if (invitation.status === "expired" || invitation.expiresAt < new Date()) {
    return { ok: false as const, status: 400, error: "Invitation has expired" };
  }

  const existingMember = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId: invitation.workspaceId,
        userId: user.id,
      },
    },
  });
  if (invitation.status === "accepted") {
    if (!existingMember) {
      await prisma.workspaceMember.create({
        data: {
          workspaceId: invitation.workspaceId,
          userId: user.id,
          role: invitation.role || "member",
        },
      });
      await ensurePersonForMember(invitation.workspaceId, user);
    }
    return { ok: true as const, alreadyMember: true };
  }
  if (invitation.status !== "pending") {
    return { ok: false as const, status: 400, error: "Invitation has already been accepted" };
  }

  const inviterPerson = await prisma.person.findFirst({
    where: { workspaceId: invitation.workspaceId, userId: invitation.invitedById },
    select: { id: true },
  });

  await prisma.$transaction(async (tx) => {
    await tx.workspaceMember.upsert({
      where: {
        workspaceId_userId: {
          workspaceId: invitation.workspaceId,
          userId: user.id,
        },
      },
      create: {
        workspaceId: invitation.workspaceId,
        userId: user.id,
        role: invitation.role || "member",
      },
      update: {},
    });
    await tx.invitation.update({
      where: { id: invitation.id },
      data: { status: "accepted", acceptedAt: new Date() },
    });
    const person = await linkPerson(tx, invitation.workspaceId, user);
    if (inviterPerson) {
      await rememberRelationship(
        tx,
        invitation.workspaceId,
        inviterPerson.id,
        person.id,
        relationshipToInviter
      );
    }
  });

  return { ok: true as const, alreadyMember: Boolean(existingMember) };
}

export async function ensurePersonForMember(workspaceId: string, user: Account) {
  return prisma.$transaction((tx) => linkPerson(tx, workspaceId, user));
}

export async function ensureUnlinkedPerson(workspaceId: string, email: string) {
  const existing = await prisma.person.findFirst({
    where: { workspaceId, email },
  });
  if (existing) {
    return existing;
  }
  const localPart = email.split("@")[0] || email;
  return prisma.person.create({
    data: {
      workspaceId,
      email,
      name: localPart,
      userId: null,
    },
  });
}
