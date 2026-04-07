# /wrap-up — Session Wrap-Up

## Description
End a work session cleanly. Updates the execution plan, relevant vault notes, and creates a timestamped handoff note that bridges to the next session.

## Trigger
Run before ending a work session or when switching context.

---

## Steps

### Step 1: Gather Session Activity
Review via git status, git log, and conversation context. Ask user to confirm if unclear.

### Step 2: Update Execution Plan
Read `vault/operations/execution-plan.md` and update: completed → done, started → in-progress, add new tasks, mark blocked, recalculate unblocked, update last-updated.

### Step 3: Update Relevant Vault Notes
- Feature notes: update status, spec path, last-updated
- Product index: update feature table
- Architecture notes: update status if implemented
- Decisions log: append new decisions

### Step 4: Vault Knowledge Gap Detection
Review session for knowledge not yet captured. Ask: "If a fresh session started right now and needed to work on this area, would the vault give it enough context?" If not, fill the gap.

### Step 5: Create Handoff Note
Filename: `vault/operations/handoffs/YYYY-MM-DD-NN.md` (NN = zero-padded session number for the day)

```markdown
---
title: Session Handoff — YYYY-MM-DD #NN
type: handoff
session-date: YYYY-MM-DD
session-number: NN
---

# Session Handoff — YYYY-MM-DD #NN

## What Was Done
- [Bullet list of completed work]

## Decisions Made
| Decision | Choice | Rationale |
|----------|--------|-----------|
| ... | ... | ... |

## What's Next
1. [Recommended next task with ID]
2. [Second priority]

## Blockers
- [Any active blockers, or "None"]

## Vault Updates
- [List of vault files updated this session]

## Notes for Next Session
- [Any context that would help the next session]
```

### Step 6: Commit and Push Changes
Stage relevant files, commit with descriptive message, push.

### Step 7: Confirm to User
Output: Updated files, Handoff path, Execution plan status, Next session recommendation.
