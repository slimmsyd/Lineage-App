-- Object path in the private avatars bucket. The bytes are not stored here.
-- User already has row-level security from 20261130170000_enable_rls_default_deny.
-- Enabling it again does not add a policy and does not force it onto the owner.
-- This migration does not grant anon or authenticated anything.

ALTER TABLE "User" ADD COLUMN "avatarPath" TEXT;

ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;
