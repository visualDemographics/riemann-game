---
name: checkpoint-dossier
description: Executes the checkpoint verification suite, captures headless Playwright screenshots at 1440x900 with console error checks, and formats the Checkpoint Approval Dossier.
---

# Checkpoint Dossier Protocol

## Mandatory Verification Commands
Run in order after final edits for any checkpoint:
1. `npm run typecheck`
2. `npm run test`
3. `npm run lint:katex` (Checkpoint 2+)
4. `npm run build`
5. Any checkpoint-specific Python or Playwright E2E checks.

## Visual & Console Audit
- Launch the built or dev app and capture headless Playwright screenshots at `1440x900` (and `1280x800`, `1920x1080` for layout checks).
- Attach listeners for `console` (`error`) and `pageerror`; console error count must be `0`.

## Hard-Stop Dossier Format
Every checkpoint must halt and present:
```markdown
## Checkpoint [N] Approval Dossier — `riemann-game`
1. **Files Created / Modified:** ...
2. **Verification Results:**
   - `npm run typecheck`: PASS / FAIL
   - `npm run test`: PASS / FAIL (test count + timing)
   - `npm run lint:katex`: PASS / FAIL (from CP 2+)
   - `npm run build`: PASS / FAIL (bundle summary)
   - Python / Special Checks: ...
3. **Visual Proof:** Attached screenshots at `1440x900` + console error count (`0`)
4. **Deviations / Risks / Notes:** ...
5. **Status:** HALTED — Awaiting `APPROVED` to proceed to Checkpoint [N+1].
```
Never begin Checkpoint $N+1$ until the user explicitly replies `APPROVED` (or gives scoped revision instructions).
