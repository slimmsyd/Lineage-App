-- Optional email on a tree node so an invite can be linked to a person
-- who does not have an account yet.
-- Person already has row-level security. Enabling it again adds no policy
-- and does not force it onto the owner role Prisma uses.

ALTER TABLE "Person" ADD COLUMN "email" TEXT;

CREATE INDEX "Person_workspaceId_email_idx" ON "Person"("workspaceId", "email");

ALTER TABLE public."Person" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE public."Person" FROM anon;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE public."Person" FROM authenticated;
  END IF;
END
$$;
