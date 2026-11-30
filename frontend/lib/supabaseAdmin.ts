import { createClient, SupabaseClient } from "@supabase/supabase-js";

const MEMORIES_BUCKET = "memories";
const AVATARS_BUCKET = "avatars";
const MEMORY_FILE_SIZE_LIMIT = 50 * 1024 * 1024;
const AVATAR_FILE_SIZE_LIMIT = 5 * 1024 * 1024;
const SIGNED_URL_TTL_SECONDS = 60 * 60;

let supabaseAdmin: SupabaseClient | null = null;

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Supabase Storage is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  if (!supabaseAdmin) {
    supabaseAdmin = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return supabaseAdmin;
}

export async function ensureMemoriesBucket() {
  return ensurePrivateBucket(MEMORIES_BUCKET, MEMORY_FILE_SIZE_LIMIT);
}

async function ensurePrivateBucket(name: string, fileSizeLimit: number) {
  const supabase = getSupabaseAdmin();
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();

  if (listError) {
    throw new Error(`Failed to list storage buckets: ${listError.message}`);
  }

  const existing = buckets?.find((bucket) => bucket.name === name);
  if (existing) {
    if (existing.public) {
      const { error: updateError } = await supabase.storage.updateBucket(name, {
        public: false,
        fileSizeLimit,
      });
      if (updateError) {
        throw new Error(`Failed to make ${name} bucket private: ${updateError.message}`);
      }
    }
    return name;
  }

  const { error: createError } = await supabase.storage.createBucket(name, {
    public: false,
    fileSizeLimit,
  });

  if (createError && !createError.message.toLowerCase().includes("already exists")) {
    throw new Error(`Failed to create ${name} bucket: ${createError.message}`);
  }

  return name;
}

export async function ensureAvatarsBucket() {
  return ensurePrivateBucket(AVATARS_BUCKET, AVATAR_FILE_SIZE_LIMIT);
}

export async function createAvatarSignedUrl(storagePath: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(AVATARS_BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    throw new Error(
      `Failed to create a signed avatar URL: ${error?.message ?? "missing signed URL"}`
    );
  }

  return data.signedUrl;
}

export async function listAvatarObjects(userId: string) {
  await ensureAvatarsBucket();
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage.from(AVATARS_BUCKET).list(userId, {
    limit: 100,
    sortBy: { column: "created_at", order: "desc" },
  });

  if (error) {
    throw new Error(`Failed to list avatars: ${error.message}`);
  }

  return (data ?? []).filter((file) => file.name && file.id);
}

export async function uploadAvatarObject(
  storagePath: string,
  body: Buffer,
  contentType: string
) {
  await ensureAvatarsBucket();
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage.from(AVATARS_BUCKET).upload(storagePath, body, {
    contentType,
    upsert: false,
  });

  if (error) {
    throw new Error(`Avatar upload failed: ${error.message}`);
  }
}

export async function removeAvatarObject(storagePath: string) {
  await ensureAvatarsBucket();
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage.from(AVATARS_BUCKET).remove([storagePath]);
  if (error) {
    throw new Error(`Avatar delete failed: ${error.message}`);
  }
}

export async function createMemorySignedUrl(storagePath: string) {
  const signed = await createMemorySignedUrls([storagePath]);
  const url = signed.get(storagePath);
  if (!url) {
    throw new Error("Failed to create a signed memory URL");
  }
  return url;
}

export async function createMemorySignedUrls(storagePaths: string[]) {
  const unique = Array.from(new Set(storagePaths.filter(Boolean)));
  const signed = new Map<string, string>();
  if (unique.length === 0) {
    return signed;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(MEMORIES_BUCKET)
    .createSignedUrls(unique, SIGNED_URL_TTL_SECONDS);

  if (error) {
    throw new Error(`Failed to sign memory URLs: ${error.message}`);
  }

  for (const item of data ?? []) {
    if (item.path && item.signedUrl) {
      signed.set(item.path, item.signedUrl);
    }
  }
  return signed;
}

export async function removeMemoryObject(storagePath: string) {
  await ensureMemoriesBucket();
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage.from(MEMORIES_BUCKET).remove([storagePath]);
  if (error) {
    throw new Error(`Memory delete failed: ${error.message}`);
  }
}

export { AVATARS_BUCKET, AVATAR_FILE_SIZE_LIMIT, MEMORIES_BUCKET, MEMORY_FILE_SIZE_LIMIT, SIGNED_URL_TTL_SECONDS };
