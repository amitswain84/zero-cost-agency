# Autonomous SaaS Engineering Agency — Master Law Book

## 1. Anti-Over-Engineering & Precision Rules (Mandatory)
- **Minimum Viable Code:** Write the simplest, cleanest code that solves the exact active feature. Do NOT add speculative abstractions, unrequested helper wrappers, or "just-in-case" features.
- **Surgical Edits Only:** Touch only the exact lines and files required for the active feature. Never refactor or delete unrelated working code.
- **One Feature Per Session:** Work on **only one** feature at a time (the highest-priority item in `features.json` where `"passes": false`).

## 2. Long-Running State Harness (Zero Memory Loss)
- **Session Boot Sequence (Mandatory):** At the start of every session, read `PROGRESS.md` and `features.json` (plus `SPEC.md` if architecture details are needed) before touching code.
- **Immutable Ledger (`features.json`):** NEVER delete, skip, or weaken feature descriptions or `verification_steps`. You may ONLY flip `"passes": true` after verification passes.
- **Verification Gate (`scripts/verify.js`):** A feature is NEVER complete until `node scripts/verify.js` exits with code `0` AND Chrome DevTools confirms zero runtime/console errors.
- **Session Handoff (`PROGRESS.md`):** Before ending a session or compacting context, update `PROGRESS.md` (keep strictly under 60 lines) and create a clean Git commit.

## 3. Delegation & Token Discipline
- **Use On-Demand Skills:** Load the relevant skill from `.kilo/skills/` before writing code (`postgres-patterns`, `database-migrations`, `api-design`, `vercel-react-best-practices`, `frontend-design`, `tdd-workflow`).
- **Delegate to Specialists:** Use `frontend` for UI, `qa-tester` for verification, and `debug` for root-cause errors.

## 4. Self-Healing Agency Memory
- Whenever a tricky bug or framework quirk is solved, append a 1-line rule under **Lessons Learned** below so no future agent repeats it.

## Lessons Learned
- (Agents log project-specific discoveries here automatically)
