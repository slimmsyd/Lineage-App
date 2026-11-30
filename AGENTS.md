# Kinnected

Product overview and local setup: [README.md](README.md). This file stays a table of contents.

## Project standards

The source of truth for how we build is `docs/standards/`. This file stays
a short table of contents so instructions do not dilute.

| Doc | For |
|---|---|
| `docs/standards/components.md` | Catalog of UI components — **check before creating a new one** |
| `docs/standards/security.md` | Secrets, env, data-handling — rules that bind today |
| `docs/standards/architecture.md` | Stack, directory map, funky-bug log |
| `docs/standards/branding_and_design.md` | How to use visual tokens (values stay in the token file) |

### Self-documentation rules

1. **Check `docs/standards/components.md` before creating a component.** Prefer extending an existing entry over inventing a near-duplicate.
2. **Append non-obvious bugs to the funky-bug log** in `docs/standards/architecture.md`. Do not leave them only in chat history. Same change that fixes the bug.
3. **Link, do not restate.** Secret rules, token values, and irreversible decisions have one home. Point at it.
4. **File size.** Code files (`.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.rs`, `.css`) fail `npm run lint:size` past 1,000 lines. 500 is a warning, never a target. Do not pad a small file. Do not grandfather a new file to dodge the ceiling. The check is not installed yet. Files already over the ceiling are listed in `docs/standards/architecture.md`.

Critical rules move out of this file into a check (TypeScript, lint, `lint:size`) once they are stable. This file guides. Checks enforce.

Query any standards file with "why do we have \<file\>?" — each opens with a Why-this-file blurb.

## How agents work here

The main chat is the **orchestrator**. It decides and communicates. It does not implement a whole feature in this window.

A full feature goes to a **background bundle** with its own sub-orchestrator:

| Role | Job |
|---|---|
| Planner | Writes the spec before any code |
| Implementer | Writes code that follows that spec |
| Tester | Adds unit tests and checks existing tests still pass |
| Challenger | Asks whether this solves a real problem without extra machinery |

**Skills** are repeatable workflows loaded into this conversation (design, planning, this notebook). **Sub-agents** are for heavy isolated work (research, a large test pass) so that work does not fill the main context.
