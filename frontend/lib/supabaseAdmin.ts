import { createClient, SupabaseClient } from "@supabase/supabase-js";

const MEMORIES_BUCKET = "memories";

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

  const exists = buckets?.some((bucket) => bucket.name === MEMORIES_BUCKET);
  if (exists) return MEMORIES_BUCKET;

  const { error: createError } = await supabase.storage.createBucket(MEMORIES_BUCKET, {
    public: true,
    fileSizeLimit: 50 * 1024 * 1024,
  });

  if (createError && !createError.message.toLowerCase().includes("already exists")) {
    throw new Error(`Failed to create memories bucket: ${createError.message}`);
  }

  return MEMORIES_BUCKET;
}

export { MEMORIES_BUCKET };
