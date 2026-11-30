-- Default deny for PostgREST roles on the tables that already exist.
-- No policies. anon and authenticated get nothing.
-- The Prisma connection is the table owner and bypasses row-level security.
-- Do not FORCE ROW LEVEL SECURITY here. Forcing it would deny the owner too,
-- and the Next.js server would read zero rows.
-- service_role is left in place. That key stays on the server and bypasses RLS.
-- Apply with `npx prisma migrate deploy` from frontend/. Do not run this by hand
-- against a database other than the one DIRECT_URL points at.

ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Workspace" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."WorkspaceMember" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Memory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."_prisma_migrations" ENABLE ROW LEVEL SECURITY;

-- Defense in depth. RLS is the control that matters. Revoking grants means a
-- forgotten ENABLE still does not leave the table open to the public API roles.
-- The owner role that runs Prisma is not anon or authenticated.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE public."User" FROM anon;
    REVOKE ALL ON TABLE public."Workspace" FROM anon;
    REVOKE ALL ON TABLE public."WorkspaceMember" FROM anon;
    REVOKE ALL ON TABLE public."Memory" FROM anon;
    REVOKE ALL ON TABLE public."_prisma_migrations" FROM anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE public."User" FROM authenticated;
    REVOKE ALL ON TABLE public."Workspace" FROM authenticated;
    REVOKE ALL ON TABLE public."WorkspaceMember" FROM authenticated;
    REVOKE ALL ON TABLE public."Memory" FROM authenticated;
    REVOKE ALL ON TABLE public."_prisma_migrations" FROM authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM authenticated;
  END IF;
END
$$;
