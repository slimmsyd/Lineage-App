import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/lib/authOptions";
import { prisma } from "@/lib/prisma";
import {
  createMemorySignedUrl,
  ensureMemoriesBucket,
  getSupabaseAdmin,
  MEMORIES_BUCKET,
} from "@/lib/supabaseAdmin";
import { randomUUID } from "crypto";

function toAsset(
  memory: {
    id: string;
    fileName: string;
    createdAt: Date;
    contentType: string;
    fileType: string;
    fileSize: number;
    people: unknown;
    memoryDate: Date | null;
    location: string | null;
    description: string | null;
    story: string | null;
  },
  url: string
) {
  return {
    id: memory.id,
    url,
    filename: memory.fileName,
    uploadDate: memory.createdAt.toISOString(),
    contentType: memory.contentType,
    metadata: {
      type: memory.fileType,
      description: memory.description || undefined,
      location: memory.location || undefined,
      people: Array.isArray(memory.people)
        ? (memory.people as Array<{ id?: string; name?: string }>)
            .map((person) => person.name || person.id || "")
            .filter(Boolean)
        : undefined,
      date: memory.memoryDate ? memory.memoryDate.toISOString() : undefined,
      story: memory.story || undefined,
      storage: "supabase",
      size: memory.fileSize,
      onChain: false,
    },
  };
}

async function getSessionUser() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return null;
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return null;
  }

  return user;
}

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await ensureMemoriesBucket();
    const memories = await prisma.memory.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });
    const assets = await Promise.all(
      memories.map(async (memory) =>
        toAsset(memory, await createMemorySignedUrl(memory.storagePath))
      )
    );

    return NextResponse.json({
      success: true,
      assets,
    });
  } catch (error) {
    console.error("Error listing memories:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to list memories",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "File is required" },
        { status: 400 }
      );
    }

    const peopleRaw = formData.get("people");
    const dateRaw = formData.get("date");
    const location = (formData.get("location") as string) || null;
    const description = (formData.get("description") as string) || null;
    const story = (formData.get("story") as string) || null;

    let people = null;
    if (typeof peopleRaw === "string" && peopleRaw.trim()) {
      people = JSON.parse(peopleRaw);
    }

    const memoryDate =
      typeof dateRaw === "string" && dateRaw.trim()
        ? new Date(dateRaw)
        : null;

    const contentType = file.type.startsWith("video/")
      ? "video"
      : file.type.startsWith("image/")
        ? "image"
        : "document";

    const memoryId = randomUUID();
    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    const storagePath = `${user.id}/${memoryId}-${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    await ensureMemoriesBucket();
    const supabase = getSupabaseAdmin();

    const { error: uploadError } = await supabase.storage
      .from(MEMORIES_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Storage upload failed: ${uploadError.message}`);
    }

    const signedUrl = await createMemorySignedUrl(storagePath);

    const memory = await prisma.memory.create({
      data: {
        id: memoryId,
        userId: user.id,
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        fileSize: file.size,
        contentType,
        storagePath,
        url: signedUrl,
        people: people ?? undefined,
        memoryDate: memoryDate && !Number.isNaN(memoryDate.getTime()) ? memoryDate : null,
        location,
        description,
        story,
      },
    });

    return NextResponse.json({
      success: true,
      asset: toAsset(memory, signedUrl),
    });
  } catch (error) {
    console.error("Error creating memory:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to create memory",
      },
      { status: 500 }
    );
  }
}
