import { randomUUID } from "crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  createMemorySignedUrls,
  ensureMemoriesBucket,
  getSupabaseAdmin,
  MEMORIES_BUCKET,
  MEMORY_FILE_SIZE_LIMIT,
  removeMemoryObject,
} from "@/lib/supabaseAdmin";

const DEFAULT_PAGE = 24;

export interface MemoryAsset {
  id: string;
  url: string;
  filename: string;
  uploadDate: string;
  contentType: string;
  storagePath: string;
  workspaceId: string | null;
  metadata: {
    type: string;
    description?: string;
    location?: string;
    people?: string[];
    personIds?: string[];
    date?: string;
    story?: string;
    storage: string;
    size: number;
    onChain: boolean;
  };
}

type MemoryRow = {
  id: string;
  fileName: string;
  createdAt: Date;
  contentType: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
  workspaceId: string | null;
  memoryDate: Date | null;
  location: string | null;
  description: string | null;
  story: string | null;
  personTags?: Array<{ person: { id: string; name: string } }>;
};

const memoryInclude = {
  personTags: { include: { person: { select: { id: true, name: true } } } },
} satisfies Prisma.MemoryInclude;

export function pageLimit(raw: string | null) {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_PAGE;
  }
  return Math.min(Math.floor(parsed), 60);
}

export function encodeCursor(createdAt: Date, id: string) {
  return Buffer.from(`${createdAt.toISOString()}|${id}`).toString("base64url");
}

export function decodeCursor(cursor: string | null) {
  if (!cursor) {
    return null;
  }
  try {
    const [stamp, id] = Buffer.from(cursor, "base64url").toString("utf8").split("|");
    const createdAt = new Date(stamp);
    if (!id || Number.isNaN(createdAt.getTime())) {
      return null;
    }
    return { createdAt, id };
  } catch {
    return null;
  }
}

function cursorWhere(cursor: { createdAt: Date; id: string } | null): Prisma.MemoryWhereInput {
  if (!cursor) {
    return {};
  }
  return {
    OR: [
      { createdAt: { lt: cursor.createdAt } },
      { createdAt: cursor.createdAt, id: { lt: cursor.id } },
    ],
  };
}

export async function signMemoryAssets(rows: MemoryRow[]): Promise<MemoryAsset[]> {
  await ensureMemoriesBucket();
  const signed = await createMemorySignedUrls(rows.map((row) => row.storagePath));
  return rows.map((row) => {
    const people = row.personTags?.map((tag) => tag.person.name) ?? [];
    return {
      id: row.id,
      url: signed.get(row.storagePath) ?? "",
      filename: row.fileName,
      uploadDate: row.createdAt.toISOString(),
      contentType: row.contentType,
      storagePath: row.storagePath,
      workspaceId: row.workspaceId,
      metadata: {
        type: row.fileType,
        description: row.description || undefined,
        location: row.location || undefined,
        people: people.length ? people : undefined,
        personIds: row.personTags?.map((tag) => tag.person.id),
        date: row.memoryDate ? row.memoryDate.toISOString() : undefined,
        story: row.story || undefined,
        storage: "supabase",
        size: row.fileSize,
        onChain: false,
      },
    };
  });
}

export async function listWorkspaceMemories(workspaceId: string, cursorRaw: string | null, limit: number) {
  const cursor = decodeCursor(cursorRaw);
  const rows = await prisma.memory.findMany({
    where: { workspaceId, ...cursorWhere(cursor) },
    include: memoryInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
  });
  const page = rows.slice(0, limit);
  const next = rows.length > limit ? page[page.length - 1] : null;
  return {
    assets: await signMemoryAssets(page),
    nextCursor: next ? encodeCursor(next.createdAt, next.id) : null,
  };
}

export async function listPersonMemories(personId: string, cursorRaw: string | null, limit: number) {
  const cursor = decodeCursor(cursorRaw);
  const tags = await prisma.memoryPerson.findMany({
    where: {
      personId,
      ...(cursor
        ? {
            OR: [
              { createdAt: { lt: cursor.createdAt } },
              { createdAt: cursor.createdAt, id: { lt: cursor.id } },
            ],
          }
        : {}),
    },
    include: { memory: { include: memoryInclude } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
  });
  const page = tags.slice(0, limit);
  const next = tags.length > limit ? page[page.length - 1] : null;
  return {
    assets: await signMemoryAssets(page.map((tag) => tag.memory)),
    nextCursor: next ? encodeCursor(next.createdAt, next.id) : null,
  };
}

async function tagPeople(memoryId: string, workspaceId: string, personIds: string[]) {
  const unique = Array.from(new Set(personIds));
  if (unique.length === 0) {
    return;
  }
  const people = await prisma.person.findMany({
    where: { workspaceId, id: { in: unique } },
    select: { id: true },
  });
  const allowed = new Set(people.map((person) => person.id));
  const byUser = await prisma.person.findMany({
    where: { workspaceId, userId: { in: unique } },
    select: { id: true },
  });
  for (const person of byUser) {
    allowed.add(person.id);
  }
  if (allowed.size === 0) {
    return;
  }
  await prisma.memoryPerson.createMany({
    data: Array.from(allowed).map((personId) => ({ memoryId, personId })),
    skipDuplicates: true,
  });
}

export async function createWorkspaceMemory(input: {
  workspaceId: string;
  userId: string;
  file: File;
  description: string | null;
  story: string | null;
  location: string | null;
  memoryDate: Date | null;
  personIds: string[];
}) {
  if (input.file.size > MEMORY_FILE_SIZE_LIMIT) {
    throw new Error("File must be 50 MB or smaller");
  }
  const memoryId = randomUUID();
  const safeName = input.file.name.replace(/[^\w.\-]+/g, "_");
  const storagePath = `${input.workspaceId}/${memoryId}-${safeName}`;
  const contentType = input.file.type.startsWith("video/")
    ? "video"
    : input.file.type.startsWith("image/")
      ? "image"
      : "document";

  await ensureMemoriesBucket();
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage.from(MEMORIES_BUCKET).upload(
    storagePath,
    Buffer.from(await input.file.arrayBuffer()),
    { contentType: input.file.type || "application/octet-stream", upsert: false }
  );
  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  try {
    const memory = await prisma.memory.create({
      data: {
        id: memoryId,
        userId: input.userId,
        workspaceId: input.workspaceId,
        fileName: input.file.name,
        fileType: input.file.type || "application/octet-stream",
        fileSize: input.file.size,
        contentType,
        storagePath,
        url: storagePath,
        description: input.description,
        story: input.story,
        location: input.location,
        memoryDate: input.memoryDate,
      },
      include: memoryInclude,
    });
    await tagPeople(memory.id, input.workspaceId, input.personIds);
    const tagged = await prisma.memory.findUnique({
      where: { id: memory.id },
      include: memoryInclude,
    });
    const [asset] = await signMemoryAssets([tagged ?? memory]);
    return asset;
  } catch (error) {
    await removeMemoryObject(storagePath).catch(() => undefined);
    throw error;
  }
}

export async function replaceMemoryTags(memoryId: string, workspaceId: string, personIds: string[]) {
  await prisma.memoryPerson.deleteMany({ where: { memoryId } });
  await tagPeople(memoryId, workspaceId, personIds);
}

export async function deleteMemoryRecord(memory: { id: string; storagePath: string }) {
  await removeMemoryObject(memory.storagePath);
  await prisma.memory.delete({ where: { id: memory.id } });
}
