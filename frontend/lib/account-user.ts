import { getServerSession } from "next-auth/next";
import { Prisma } from "@/generated/prisma/client";
import { authOptions } from "@/app/api/lib/authOptions";
import { decodeAvatarId, encodeAvatarId } from "@/lib/avatars";
import { prisma } from "@/lib/prisma";
import { createAvatarSignedUrl } from "@/lib/supabaseAdmin";

export const accountUserInclude = {
  memberships: true,
} satisfies Prisma.UserInclude;

export type AccountUserRecord = Prisma.UserGetPayload<{
  include: typeof accountUserInclude;
}>;

export interface AccountUser {
  id: string;
  _id: string;
  email: string;
  name: string;
  profileImage: string | null;
  profileImageId: string | null;
  avatarPath: string | null;
  gender: string | null;
  occupation: string | null;
  phoneNumber: string | null;
  birthDay: Date | null;
  maritalStatus: string | null;
  location: string | null;
  bio: string | null;
  interests: string[];
  contributions: string[];
  settings: Prisma.JsonValue | null;
  familyRole: string;
  role: string;
  primaryWorkspaceId: string | null;
  createdAt: Date;
  updatedAt: Date;
  workspaces: Array<{
    workspaceId: string;
    role: string;
    joinedAt: string;
  }>;
  milestones: [];
}

export function toAccountUser(user: AccountUserRecord): AccountUser {
  return {
    id: user.id,
    _id: user.id,
    email: user.email,
    name: user.name,
    profileImage: user.profileImage,
    profileImageId: user.avatarPath ? encodeAvatarId(user.avatarPath) : null,
    avatarPath: user.avatarPath,
    gender: user.gender,
    occupation: user.occupation,
    phoneNumber: user.phoneNumber,
    birthDay: user.birthDay,
    maritalStatus: user.maritalStatus,
    location: user.location,
    bio: user.bio,
    interests: user.interests,
    contributions: user.contributions,
    settings: user.settings,
    familyRole: user.familyRole,
    role: user.role,
    primaryWorkspaceId: user.primaryWorkspaceId,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    workspaces: user.memberships.map((membership) => ({
      workspaceId: membership.workspaceId,
      role: membership.role,
      joinedAt: membership.joinedAt.toISOString(),
    })),
    milestones: [],
  };
}

export async function accountUserForClient(user: AccountUserRecord): Promise<AccountUser> {
  const account = toAccountUser(user);
  if (!user.avatarPath) {
    return account;
  }

  try {
    return {
      ...account,
      profileImage: await createAvatarSignedUrl(user.avatarPath),
    };
  } catch (error) {
    console.error("Avatar signed URL failed:", error);
    return account;
  }
}

export async function currentAccount() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return null;
  }
  return prisma.user.findUnique({
    where: { email: session.user.email },
    include: accountUserInclude,
  });
}

export async function setAccountAvatar(userId: string, avatarPath: string | null) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { avatarPath },
    include: accountUserInclude,
  });
  await syncLinkedPeople(user);
  return user;
}

export async function syncLinkedPeople(user: AccountUserRecord) {
  await prisma.person.updateMany({
    where: { userId: user.id },
    data: {
      name: user.name,
      bio: user.bio,
      birthDate: user.birthDay,
      avatarPath: user.avatarPath,
    },
  });
}

function isExternalProfileImage(value: string) {
  if (!value) {
    return false;
  }
  if (value.startsWith("/api/images/")) {
    return false;
  }
  if (value.includes("/storage/v1/object/sign/")) {
    return false;
  }
  if (value.includes(".supabase.co/")) {
    return false;
  }
  return true;
}

function asOptionalString(value: unknown): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return null;
  }
  if (typeof value !== "string") {
    return undefined;
  }
  return value;
}

function asRequiredString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed;
}

function asStringList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  return value.filter((item): item is string => typeof item === "string");
}

function asDate(value: unknown): Date | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null || value === "") {
    return null;
  }
  if (typeof value !== "string" && typeof value !== "number" && !(value instanceof Date)) {
    return undefined;
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }
  return date;
}

function asSettings(value: unknown): Prisma.InputJsonValue | typeof Prisma.DbNull | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return Prisma.DbNull;
  }
  if (typeof value !== "object" || Array.isArray(value)) {
    return undefined;
  }
  return value as Prisma.InputJsonValue;
}

// Account fields the profile form already sends. Milestone, wallet, and NFT
// keys are ignored. Password is not updated here.
export function accountUpdateFromBody(body: unknown): Prisma.UserUncheckedUpdateInput {
  if (!body || typeof body !== "object") {
    return {};
  }

  const record = body as Record<string, unknown>;
  const data: Prisma.UserUncheckedUpdateInput = {};

  const name = asRequiredString(record.name);
  if (name) {
    data.name = name;
  }

  const email = asRequiredString(record.email);
  if (email) {
    data.email = email;
  }

  const familyRole = asRequiredString(record.familyRole);
  if (familyRole) {
    data.familyRole = familyRole;
  }

  const role = asRequiredString(record.role);
  if (role) {
    data.role = role;
  }

  const occupation = asOptionalString(record.occupation);
  if (occupation !== undefined) {
    data.occupation = occupation;
  }
  const phoneNumber = asOptionalString(record.phoneNumber);
  if (phoneNumber !== undefined) {
    data.phoneNumber = phoneNumber;
  }
  const gender = asOptionalString(record.gender);
  if (gender !== undefined) {
    data.gender = gender;
  }
  const maritalStatus = asOptionalString(record.maritalStatus);
  if (maritalStatus !== undefined) {
    data.maritalStatus = maritalStatus;
  }
  const location = asOptionalString(record.location);
  if (location !== undefined) {
    data.location = location;
  }
  const bio = asOptionalString(record.bio);
  if (bio !== undefined) {
    data.bio = bio;
  }
  const profileImage = asOptionalString(record.profileImage);
  if (profileImage === null || profileImage === "") {
    data.profileImage = null;
  } else if (profileImage && isExternalProfileImage(profileImage)) {
    data.profileImage = profileImage;
  }

  const imageKey = asOptionalString(record.profileImageId) ?? asOptionalString(record.avatarPath);
  if (imageKey === null || imageKey === "") {
    data.avatarPath = null;
  } else if (imageKey) {
    const storagePath = decodeAvatarId(imageKey);
    if (storagePath) {
      data.avatarPath = storagePath;
    }
  }

  const birthDay = asDate(record.birthDay);
  if (birthDay !== undefined) {
    data.birthDay = birthDay;
  }

  const interests = asStringList(record.interests);
  if (interests) {
    data.interests = interests;
  }

  const contributions = asStringList(record.contributions);
  if (contributions) {
    data.contributions = contributions;
  }

  const settings = asSettings(record.settings);
  if (settings !== undefined) {
    data.settings = settings;
  }

  if (record.primaryWorkspaceId === null || record.primaryWorkspaceId === "") {
    data.primaryWorkspaceId = null;
  } else if (typeof record.primaryWorkspaceId === "string") {
    data.primaryWorkspaceId = record.primaryWorkspaceId;
  }

  return data;
}
