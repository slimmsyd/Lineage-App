import { createClient, SupabaseClient } from "@supabase/supabase-js";

const MEMORIES_BUCKET = "memories";
const MEMORY_FILE_SIZE_LIMIT = 50 * 1024 * 1024;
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
  const supabase = getSupabaseAdmin();
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();

  if (listError) {
    throw new Error(`Failed to list storage buckets: ${listError.message}`);
  }

  const existing = buckets?.find((bucket) => bucket.name === MEMORIES_BUCKET);
  if (existing) {
    if (existing.public) {
      const { error: updateError } = await supabase.storage.updateBucket(MEMORIES_BUCKET, {
        public: false,
        fileSizeLimit: MEMORY_FILE_SIZE_LIMIT,
      });
      if (updateError) {
        throw new Error(`Failed to make memories bucket private: ${updateError.message}`);
      }
    }
    return MEMORIES_BUCKET;
  }

  const { error: createError } = await supabase.storage.createBucket(MEMORIES_BUCKET, {
    public: false,
    fileSizeLimit: MEMORY_FILE_SIZE_LIMIT,
  });

  if (createError && !createError.message.toLowerCase().includes("already exists")) {
    throw new Error(`Failed to create memories bucket: ${createError.message}`);
  }

  return MEMORIES_BUCKET;
}

export async function createMemorySignedUrl(storagePath: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(MEMORIES_BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    throw new Error(
      `Failed to create a signed memory URL: ${error?.message ?? "missing signed URL"}`
    );
  }

  return data.signedUrl;
}

export { MEMORIES_BUCKET };
