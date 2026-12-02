# ECC Context & Token Optimization Guardrails
1. **Serena First (70% Token Savings):** Always use `serena` symbol tools (`find_symbol`, `find_referencing_symbols`) before reading full files.
2. **80% Context Rule:** Never start a large multi-file refactor above 75% context usage. Update `STATE.md` and start a clean session.
3. **Fresh-Context Review:** After `code` or `frontend` finishes a feature, run `qa-tester` or `debug` in a fresh subagent context to audit the diff.
4. **Secret Guard:** Never read, print, or commit `.env` values.
