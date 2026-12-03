# Safe Feature Delivery Workflow (/safe-feature)

Execute these exact steps in order for the highest-priority `"passes": false` feature in `features.json`:

1. **Isolate on a Feature Branch:**
   - Ensure `main` is clean, then create and switch to a branch: `git checkout -b feat/<feature-id>` (e.g. `feat/feat-002`).
2. **Plan & Implement Surgically:**
   - Read `SPEC.md` and `PROGRESS.md`. Use `serena` symbol tools before reading full files.
   - Implement ONLY the single active feature with minimum viable code.
3. **Verify & Self-Heal:**
   - Run `node scripts/verify.js`. Fix any typecheck, lint, test, or build errors until it exits `0`.
   - Check the live page via `chrome-devtools` MCP to confirm zero console or network `500` errors.
4. **Commit, Merge & Handoff:**
   - Flip `"passes": true` for ONLY this feature in `features.json`.
   - Update `PROGRESS.md` (keep under 60 lines).
   - Commit on the feature branch, switch to `main`, merge (`git checkout main && git merge feat/<feature-id> --no-ff`), and delete the temporary branch (`git branch -d feat/<feature-id>`).
