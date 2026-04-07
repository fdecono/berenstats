# /blueprint — Research-Driven Specification Orchestrator

## Description
Investigate features online before building them. Research competitors, best UI/UX patterns, technical approaches, and market context — then synthesize into living specification documents that guide implementation.

Two modes:
- **Foundation** (`/blueprint foundation`) — Project-level Phase 0. Competitors, architecture, UX patterns, market analysis.
- **Feature** (`/blueprint <feature-name>`) — Single feature deep dive. Best practices, competitor approaches, data models, UI/UX.

## Trigger
Use when the user runs `/blueprint` with arguments.

---

## IMPORTANT: CONSISTENCY PROTOCOL

Every single run of this skill MUST:
1. **Read existing docs first** — Load `docs/foundation/PROJECT.md` and any related feature docs before doing anything
2. **Update PROJECT.md** — Add/update the feature entry, decisions, and cross-references
3. **Check for conflicts** — If research contradicts an existing decision, flag it explicitly to the user
4. **Update CHANGELOG.md** — Append a dated entry describing what was researched and what docs were created/updated
5. **Review other feature specs** — If the new research affects previously documented features, update those docs too
6. **Maintain naming conventions** — All feature names use kebab-case. All files follow the pattern: `<topic>.md`

---

## MODE: FOUNDATION (`/blueprint foundation`)

### Purpose
Establish the entire project's research foundation. Run this ONCE at project start. It creates the base documents that every feature spec will reference.

### Step 1: Read Context
Read these files if they exist:
- docs/foundation/PROJECT.md
- docs/CHANGELOG.md
- Any existing files in docs/foundation/
- Any existing files in docs/features/

### Step 2: Spawn 4 Parallel Research Agents

Launch these 4 agents simultaneously using the Agent tool. Each agent uses WebSearch and WebFetch to investigate.

**Agent 1: Competitor Analysis**
Research direct competitors in the amateur football/soccer team stats tracking space. For EACH competitor found: name, URL, pricing, key features, target market, strengths/weaknesses from reviews. Also research what amateur teams currently use (spreadsheets, WhatsApp, paper) and their pain points.
Write findings to: docs/foundation/competitors.md

**Agent 2: Technical Architecture Research**
Research best practices for React + Go + PostgreSQL stack. Cover: REST API design for sports stats, PostgreSQL schema patterns for match/player/stats data, Google OAuth integration with Go, real-time updates for live match tracking, mobile-first PWA patterns with React.
Write findings to: docs/foundation/tech-architecture.md

**Agent 3: UI/UX Patterns Research**
Research the best UI/UX patterns for sports stats apps. Cover: stats dashboard layouts, mobile-first design for sports apps, dark mode design patterns, data visualization for sports stats, card-based UI patterns, anonymous voting UX.
Write findings to: docs/foundation/ux-patterns.md

**Agent 4: Market & Domain Research**
Research the amateur football team management space. Cover: how amateur teams operate, pain points in stat tracking, what features matter most, pricing expectations, growth opportunities.
Write findings to: docs/foundation/market-analysis.md

### Step 3: Synthesize into PROJECT.md
After ALL 4 agents complete, create docs/foundation/PROJECT.md with: Vision, Target User, Key Insights, Competitive Positioning, Technical Decisions, UX Principles, Product Roadmap Summary, Feature Index, Cross-Cutting Concerns, Open Questions.

### Step 4: Update CHANGELOG.md
### Step 5: Update Vault (spawn Agent 5: Vault Sync to update all relevant vault notes)

---

## MODE: FEATURE (`/blueprint <feature-name>`)

### Step 1: Read Context (REQUIRED — if PROJECT.md missing, tell user to run /blueprint foundation first)
### Step 2: Identify Feature Scope (phase, dependencies, user types)
### Step 3: Spawn 3 Parallel Research Agents (UX Research, Competitor Analysis, Technical Approach)
### Step 4: Synthesize into Feature Spec (docs/features/[FEATURE]/spec.md)
### Step 5: Create Implementation Plan (docs/features/[FEATURE]/plan.md)
### Step 6: Update Project-Level Documents (PROJECT.md, CHANGELOG.md, cross-check existing specs)
### Step 7: Update Vault (spawn Vault Sync agent)

## AGENT CONFIGURATION
- Use `subagent_type: "general-purpose"` for all research agents
- Each agent uses `WebSearch` and `WebFetch` as primary tools
- Each agent writes its output file directly using `Write`
- Run all research agents in **parallel** (single message with multiple Agent calls)
- After all agents complete, the main orchestrator synthesizes and creates spec/plan files

## QUALITY CHECKLIST
Before finalizing any blueprint run, verify:
- [ ] All research files written to correct paths
- [ ] spec.md has all required sections filled (not just headers)
- [ ] plan.md has concrete, actionable phases
- [ ] PROJECT.md updated with new feature entry
- [ ] CHANGELOG.md updated with dated entry
- [ ] No conflicts with existing feature specs (or conflicts are flagged)
- [ ] Open questions section is populated (don't hide unknowns)
- [ ] Vault updated: feature note, product index, execution plan, decisions log
