# /resume — Session Resumption

## Description
Resume work from where the last session left off. Reads the vault's execution plan and latest handoff note to establish full context.

## Trigger
Run at the beginning of every work session.

---

## Steps

### Step 1: Read Vault State
Read these files in this order:
1. `vault/_index.md` — project overview and current phase
2. `vault/operations/execution-plan.md` — task statuses and dependency graph
3. Find the latest file in `vault/operations/handoffs/` (sort by filename descending, take the first one). If no handoff files exist, this is the first session — skip to Step 4.
4. Read that latest handoff note for previous session context.

### Step 2: Identify Current State
From the execution plan, extract:
- **Current phase** (from frontmatter `current-phase`)
- **Completed tasks** (status = done, with completion dates)
- **In-progress tasks** (status = in-progress)
- **Blocked tasks** (status = blocked, note why)
- **Unblocked tasks** (status = not-started, where ALL tasks in "Depends On" column have status = done)

From the latest handoff note (if it exists), extract:
- What was accomplished last session
- Decisions made
- What was recommended as next
- Active blockers

### Step 3: Load Relevant Context
Based on the next unblocked/in-progress tasks, selectively read relevant vault department notes:
- If task involves a **feature** → read `vault/product/features/<feature>.md` + its spec
- If task involves **architecture/infrastructure** → read `vault/architecture/_index.md` + specific note
- If task involves **UI work** → read `vault/design/_index.md` + relevant design note
- If task involves **business decisions** → read `vault/business/_index.md` + relevant note

Only load what's needed. Do NOT read all vault notes.

### Step 4: Present Session Summary
Output structured summary: Phase, Last Session, Completed, In Progress, Blocked, Ready to Start (Unblocked), Recommended Next Action, Context Loaded.

### Step 5: Start Dev Server for UI Work
If ANY recommended tasks involve UI: start dev server using `preview_start`.

### Step 6: Confirm with User
Ask: "Ready to work on **[recommended task]**? Or would you prefer a different task?"

---

## UI Implementation Loop
When implementing UI features:
1. **Design** — Use `/frontend-design` skill. Read `vault/design/` notes first.
2. **Implement** — Write the code.
3. **Verify** — preview_console_logs, preview_snapshot, preview_inspect, preview_screenshot.
4. **Fix** — If issues found, fix and re-verify.
5. **Move on** — Only mark done after preview verification passes.
