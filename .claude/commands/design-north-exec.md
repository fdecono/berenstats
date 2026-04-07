# /design-north-exec — Design Reference Implementor

## Description
Apply selected design choices from a `/design-north` analysis. Reads reference doc, presents choices, executes changes using `/frontend-design` skill.

## Trigger
Use when the user runs `/design-north-exec` with arguments.

---

## Execution Protocol

### Phase 1: Load Reference
- "list" or empty → show available references in docs/design-north/, ask which to use
- Site name → read that reference, extract APP-XX suggestions
- Specific APP-XX IDs → pre-select those and skip to Phase 3

### Phase 2: Present Choices
Display all APP-XX suggestions in a table:

| ID | Target | What to Adopt | Effort | Impact |
|----|--------|---------------|--------|--------|
| APP-01 | ... | ... | medium | high |
| ... | ... | ... | ... | ... |

Ask user which to implement (can select multiple).

### Phase 3: Implementation Planning
For each selected APP-XX:
1. Read full suggestion details from reference doc
2. Find existing code that will be modified (Glob, Read)
3. Read vault/design/_index.md for current design system
4. Create implementation plan

Present plan for user approval before executing.

### Phase 4: Execute Changes
For each approved change:
1. Use `/frontend-design` skill for significant UI work
2. Edit existing files (prefer Edit over Write)
3. Verify with preview tools:
   - preview_snapshot
   - preview_screenshot
   - preview_console_logs
   - preview_inspect
4. Fix any issues found
5. Take final screenshot

### Phase 5: Update Reference Doc
In the design-north file:
- Update status at top (partially-applied / applied)
- Mark each implemented APP-XX with:
  - `[x] Implemented: YYYY-MM-DD`
  - Files modified

### Phase 6: Summary
Report to user:
- Implemented items
- Files modified
- Before/after screenshots (if available)
- Skipped items
- Suggested follow-ups

## Important Rules
- **Never copy designs verbatim** — adapt to dark purple theme and project context
- **Preserve functionality** — design changes shouldn't break features
- **Use `/frontend-design`** for significant UI work
- **Verify with preview tools** — don't mark done until verified
- **Incremental** — implement one APP-XX at a time, verify, then continue
- **Mobile-first** — verify with preview_resize to mobile dimensions
