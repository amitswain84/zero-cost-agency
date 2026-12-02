# Autonomous SaaS Engineering Agency — Master Law Book

## 1. Anti-Over-Engineering & Precision Rules (Mandatory)
- **Minimum Viable Code:** Write the simplest, cleanest code that solves the exact requirement. Do NOT add speculative abstractions, unrequested helper wrappers, extra files, or "just-in-case" features.
- **Surgical Edits Only:** Touch only the exact lines and files required for the active task. Never refactor, reformat, or delete unrelated working code.
- **Think Before Coding:** If requirements are ambiguous or affect database/auth schemas, list assumptions and verify the plan in `SPEC.md` before writing code.

## 2. Execution Protocol (Plan -> Build -> Verify)
- **Plan First:** Maintain `SPEC.md` (architecture & contracts) and `STATE.md` (live task checklist).
- **Use On-Demand Skills:** Load the relevant skill from `.kilo/skills/` before working (`postgres-patterns`, `database-migrations`, `api-design`, `vercel-react-best-practices`, `frontend-design`, `tdd-workflow`).
- **Delegate to Specialists:** Use `frontend` for UI, `qa-tester` for automated tests, and `debug` for root-cause errors.
- **Verification Gate:** A task is NEVER complete until typecheck, lint, and tests pass with zero errors.

## 3. Self-Healing Agency Memory
- Whenever a tricky bug or framework quirk is solved, append a 1-line rule under **Lessons Learned** below so no future agent repeats it.

## Lessons Learned
- (Agents log project-specific discoveries here automatically)
