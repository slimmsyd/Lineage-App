# ADR 0002: A person in the tree is not a user account

## Status

Accepted

## Context

The Mongo `User` document was both the login and the family-tree node. Relatives who never signed up, and relatives who have died, were still `User` rows, or they were missing. Wallet addresses, NFT validation requests, and milestones lived on that same document.

NextAuth now stores the session id as Prisma `User.id`. The tree has to include people who have no password and no Google account. Copying every relative into `User` would invent emails and password hashes for people who cannot sign in.

The owner is dropping NFT, wallet, and milestone features. Life clock, support tickets, and beta signup stay. There is no Mongo data to copy.

## Decision

- `User` is the NextAuth account only. Google sign-in, the credentials provider, signup, and the session callback read and write this table. The JWT subject and `session.user.id` are `User.id`.
- `Person` is the tree node. It belongs to a workspace. `userId` is null when that relative has no account. Deleting the account sets `userId` to null and leaves the node.
- A relationship is one row in `Relationship`: workspace, from person, to person, and a `RelationshipType`. Stored rows are only `PARENT` and `SPOUSE`. A parent edge points from the parent to the child. `mother`, `father`, `parent`, and `mom` write that edge. `son`, `daughter`, and `child` write the same edge in the other direction. `husband` and `wife` write `SPOUSE`, with the two ids kept in one order so the pair is a single row. `CHILD` and `SIBLING` are derived when the tree is read: a child edge reverses a parent edge, and a sibling edge joins two people who share a parent. Nickname duplicates do not get their own rows. Grandparent, aunt, uncle, cousin, niece, and nephew are not stored in this step.
- `Relationship.status` is `ACCEPTED` for an edge the tree should show. A later request flow can write `PENDING` or `REJECTED` on the same table. There is no second relationship-request table.
- `Favorite` replaces the Mongo `favorites` id list and the `favs` string list. It points at `Memory`, not at a Mongo media id.
- `Memory.workspaceId` is nullable. Rows created before the column existed stay valid.
- Milestone, wallet, and NFT columns are not created.
- Life clock numbers are a `LifeClock` row keyed by `userId`, not a nested object on `User`. Support tickets and beta signups are their own tables, with the fields the current Mongoose models store.

Row-level security for these tables is the rule in `docs/standards/security.md` and `docs/adr/0001-supabase-only-with-rls-default-deny.md`. This file does not restate it.

## Consequences

- Profile routes read Prisma `User`. A save copies name, bio, birth date, and `avatarPath` onto every linked `Person`. The family tree read is `GET /api/workspaces/[workspaceId]/tree`. Invite and media routes still read Mongo until their own PRs. Do not write a sync job from Mongo.
- The account routes `/api/users/current`, `/api/user/details`, and `/api/users/[userId]` read and update Prisma. They ignore milestone and wallet fields in the body.
- A route that still sends `mother` or `mom` has to map that string to `RelationshipType` when it moves. The database will reject the nickname.
- One account can be linked to one `Person` per workspace. Many nodes in a workspace have a null `userId`. `Person.email` is optional. Accepting an invitation sets `userId` on an unlinked person with that email instead of creating a second node.
