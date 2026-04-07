# Project Bootstrap — AI-Assisted Development Framework

> **What this is**: A master prompt file that initializes any new project with a complete AI-assisted development workflow. Give this to Claude Code at the start of a new project. It will run an interview to define your project, then scaffold all the necessary infrastructure for persistent context, research-driven development, and session continuity.

> **Origin**: Extracted from a production Padel Club Management SaaS built with this exact system across 25+ sessions. Adapted from a Reddit r/ClaudeAI pattern (Obsidian-as-brain for Claude Code).

---

## How to Use

1. Create a new project directory
2. Place this file at the project root as `BOOTSTRAP.md`
3. Open Claude Code in the project directory
4. Tell Claude: "Read BOOTSTRAP.md and initialize this project"
5. Claude will interview you, then scaffold everything

---

## PHASE 1: PROJECT INTERVIEW

Before scaffolding anything, Claude must conduct a structured interview to define the project parameters. Ask these questions conversationally — not as a wall of text. Group them into 3-4 rounds.

### Round 1: Project Identity
- **What are you building?** (1-2 sentence description)
- **Who is this for?** (target users — be specific about roles: admin, end-user, etc.)
- **What market/region?** (affects payments, language, compliance, UX expectations)
- **Solo dev or team?** (affects branching strategy, PR workflow, parallel agent usage)

### Round 2: Technical Stack
- **Frontend framework?** (default recommendation: Next.js 14+ App Router)
- **Backend/database?** (default recommendation: Supabase — PostgreSQL + Auth + Realtime + Storage)
- **Deployment target?** (default recommendation: Vercel)
- **Payment provider?** (region-specific: Stripe, MercadoPago, Razorpay, etc.)
- **Notification channels?** (WhatsApp, SMS, Email, Push — prioritize by market)
- **PWA or native?** (PWA-first is recommended for MVP)
- **Any other integrations?** (calendars, maps, analytics, CRM, etc.)

### Round 3: Product Scope
- **What's the MVP?** (the smallest thing that replaces the current workflow)
- **What does the current workflow look like?** (what are you replacing — WhatsApp groups, spreadsheets, paper?)
- **Can you outline 3-4 phases?** Phase 0 = MVP, then growth phases
- **What are the core entities?** (users, bookings, products, etc. — the nouns of the system)
- **What are the key user flows?** (the verbs — book, pay, manage, notify)

### Round 4: Preferences & Constraints
- **Language for code and docs?** (default: English)
- **Design preferences?** (dark mode, mobile-first, existing brand colors?)
- **Any existing code or designs?** (starting from scratch vs. migrating)
- **Budget constraints?** (affects hosting, API choices, tier selections)
- **Timeline pressure?** (affects MVP scope and phase planning)

After the interview, Claude summarizes the answers and asks for confirmation before proceeding.

---

## PHASE 2: SCAFFOLD PROJECT STRUCTURE

After interview confirmation, create the following structure. This is the complete AI infrastructure — the actual app code structure depends on the chosen framework.

### 2.1: CLAUDE.md (Project Constitution)

Create `CLAUDE.md` at the project root. This is the most important file — Claude reads it at the start of every conversation.

```markdown
# CLAUDE.md — [PROJECT_NAME]

## Project
[1-2 sentence description from interview]. [Solo dev / Team size]. [Target market].

**Stack**: [Framework], [Database/Backend], [Payment], [Notifications], [Deployment], [PWA/Native].

**Current Phase**: Phase 0 — MVP ([MVP description])

## Vault: Persistent Agent Memory

This project uses an Obsidian-style vault at `vault/` as a persistent knowledge base across sessions.

### Structure
```
vault/
  _index.md              → Start here. Project overview + department links.
  architecture/          → Tech stack, schema, patterns, decisions
  product/               → Features, roadmap, specs
  business/              → Market, competitors, pricing
  design/                → UX patterns, design system
  operations/            → Execution plan, handoffs, session logs
```

### Session Protocol
1. **Start**: Run `/resume` to load context from vault
2. **During**: Reference vault notes for decisions and context. Update notes when making decisions.
3. **End**: Run `/wrap-up` to persist state for the next session

### How to Read the Vault
- Always read `vault/_index.md` first for orientation
- Read department `_index.md` for scoped context (not the full department)
- Drill into individual notes only when actively working on that topic
- Do NOT read all vault notes at once — context budget matters
- The vault summarizes `docs/`; use `docs/` for deep reference when needed

## Commands
- `/blueprint foundation` — Run foundation research (populates docs/ and vault/)
- `/blueprint <feature>` — Deep-dive a feature (creates spec + updates vault)
- `/resume` — Resume from last session (reads execution plan + latest handoff)
- `/wrap-up` — End session (updates execution plan, creates handoff note)
- `/research <topic>` — Deep-dive online research on any topic
- `/design-north <url>` — Extract design DNA from a reference website
- `/design-north-exec <site>` — Apply selected design choices from a reference

## Conventions
- [Language] for all code and documentation
- kebab-case for file and directory names
- Vault notes use `[[wikilink]]` format for cross-references
- Vault notes use YAML frontmatter
- Feature statuses: `not-started` | `researched` | `specced` | `in-progress` | `done` | `blocked`
- Architecture statuses: `proposed` | `decided` | `implemented` | `deprecated`
- **UI work**: Always use `/frontend-design` skill when creating or updating UI components/pages. Read `vault/design/` notes for design system context before implementing. **After implementing**, verify with preview tools: start the dev server, then use `preview_snapshot`, `preview_inspect`, `preview_console_logs`, and `preview_screenshot` to confirm the UI renders correctly, has no console errors, and matches the design intent. Fix any issues found before marking the task as done.

## Key Architecture Decisions
[Populated after /blueprint foundation — leave empty initially]

## Documentation
- `vault/` — Compressed, agent-optimized knowledge base (read this first)
- `docs/foundation/` — Full research documents (deep reference)
- `docs/features/<name>/` — Feature specs and implementation plans
- `docs/foundation/PROJECT.md` — Master project blueprint
```

### 2.2: Vault Structure

Create the full vault directory tree with seed `_index.md` files:

```
vault/
├── _index.md                    # Root: project overview + department links
├── architecture/
│   └── _index.md                # Tech stack summary + key decisions
├── product/
│   ├── _index.md                # Feature table (all features, all phases)
│   ├── roadmap.md               # Phase breakdown with timeline
│   └── features/                # One file per feature (created by /blueprint)
├── business/
│   ├── _index.md                # Market positioning + competitive edge
│   └── competitors/
│       └── _index.md            # Comparison table (populated by /blueprint foundation)
├── design/
│   └── _index.md                # Design principles + system overview
├── operations/
│   ├── _index.md                # Session protocol reference
│   ├── execution-plan.md        # Master task tracker with dependency graph
│   ├── decisions-log.md         # Append-only decision record
│   └── handoffs/                # Session handoff notes (created by /wrap-up)
└── research/                    # Ad-hoc research notes (created by /research)
```

#### Vault Note Format (all notes follow this)

```yaml
---
title: Note Title
type: [index | research | handoff | decisions-log | execution-plan]
category: [architecture | product | business | design | operations]
status: [not-started | researched | specced | in-progress | done | blocked | proposed | decided | implemented | deprecated]
priority: [critical | high | medium | low]
depends-on:
  - "[[wikilink-to-dependency]]"
blocks:
  - "[[wikilink-to-dependent]]"
related:
  - "[[wikilink-to-related]]"
tags: [tag1, tag2]
phase: [0 | 1 | 2 | 3]
source: docs/path/to/source.md
last-updated: YYYY-MM-DD
---

[Body: max 60 lines, bullet lists, wikilinks for cross-references]
```

#### Vault _index.md Template (Root)

```markdown
---
title: [PROJECT_NAME]
type: index
last-updated: YYYY-MM-DD
---

# [PROJECT_NAME]

## Quick Context
- **What**: [1-sentence description]
- **Who**: [Target users]
- **Stack**: [Tech stack summary]
- **Phase**: Phase 0 — [MVP name]

## Departments
- [[architecture/_index|Architecture]] — Tech stack, schema, patterns, decisions
- [[product/_index|Product]] — Features, roadmap, specifications
- [[business/_index|Business]] — Market, competitors, pricing
- [[design/_index|Design]] — UX patterns, design system
- [[operations/_index|Operations]] — Execution plan, handoffs, session logs

## Key Insights
[Populated after /blueprint foundation]

## Recent Research
[Populated by /research runs — shows latest 5 entries]
```

#### Execution Plan Template

```markdown
---
title: Execution Plan
type: execution-plan
current-phase: "Phase 0 — MVP"
last-updated: YYYY-MM-DD
---

# Execution Plan

## Phase 0 — MVP ([description])

| ID | Task | Status | Depends On | Blocks |
|----|------|--------|------------|--------|
| 0.1 | Foundation research (/blueprint foundation) | not-started | — | 0.2, 0.3 |
| 0.2 | [First infrastructure task] | not-started | 0.1 | ... |
| 0.3 | [Second task] | not-started | 0.1 | ... |

## Dependency Graph
```
0.1 Foundation Research
 ├─► 0.2 [task]
 │    └─► 0.4 [task]
 └─► 0.3 [task]
```

## Unblocked Now
- **0.1**: Foundation research — no dependencies, start here

## Blocked
None

## Known Issues (Open)
None

## Known Issues (Resolved)
None
```

#### Decisions Log Template

```markdown
---
title: Decisions Log
type: decisions-log
last-updated: YYYY-MM-DD
---

# Decisions Log

| # | Date | Decision | Choice | Rationale | Vault Note |
|----|------|----------|--------|-----------|------------|
| 1 | YYYY-MM-DD | [First decision from interview] | [Choice] | [Why] | [[vault-note]] |
```

### 2.3: Docs Structure

```
docs/
├── CHANGELOG.md                 # Running log of all /blueprint and /research runs
├── foundation/                  # Populated by /blueprint foundation
│   ├── PROJECT.md              # Master project blueprint
│   ├── competitors.md          # Competitor landscape
│   ├── tech-architecture.md    # Technical decisions & patterns
│   ├── ux-patterns.md          # UI/UX pattern library
│   └── market-analysis.md      # Domain & market research
├── features/                    # Populated by /blueprint <feature>
│   └── [feature-name]/
│       ├── ux-research.md
│       ├── competitor-analysis.md
│       ├── tech-research.md
│       ├── spec.md
│       └── plan.md
├── design-north/                # Populated by /design-north
│   └── [site-name].md
├── research/                    # Populated by /research
│   └── [topic-name]/
│       ├── summary.md
│       ├── findings.md
│       ├── alternatives.md
│       ├── patterns.md
│       └── sources.md
└── setup/                       # Manual setup guides (OAuth, deployment, etc.)
```

### 2.4: Claude Code Commands

Create `.claude/commands/` with the following 6 skill files. Each is a complete prompt that Claude executes when the user runs the corresponding slash command.

---

#### `.claude/commands/blueprint.md`

```markdown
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
Research direct competitors in the project's domain. For EACH competitor found: name, URL, pricing, key features, target market, strengths/weaknesses from reviews. Also research what the target market currently uses (manual processes, competing tools) and their pain points.
Write findings to: docs/foundation/competitors.md

**Agent 2: Technical Architecture Research**
Research best practices for the chosen tech stack. Cover: multi-tenancy patterns, core data models, real-time features, payment integration, offline/PWA patterns, auth patterns, database schema design for the domain.
Write findings to: docs/foundation/tech-architecture.md

**Agent 3: UI/UX Patterns Research**
Research the best UI/UX patterns for the project's core flows. Cover: primary interaction patterns, admin dashboard patterns, mobile-first patterns, onboarding flows, market-specific UX expectations.
Write findings to: docs/foundation/ux-patterns.md

**Agent 4: Market & Domain Research**
Research the business domain deeply. Cover: how businesses in this space operate day-to-day, market context and growth, pricing structures, regulatory/compliance requirements, post-MVP opportunities.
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
```

---

#### `.claude/commands/resume.md`

```markdown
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
```

---

#### `.claude/commands/wrap-up.md`

```markdown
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

Sections: What Was Done, Decisions Made, What's Next, Blockers, Vault Updates, Notes for Next Session.

### Step 6: Commit and Push Changes
Stage relevant files, commit with descriptive message, push.

### Step 7: Confirm to User
Output: Updated files, Handoff path, Execution plan status, Next session recommendation.
```

---

#### `.claude/commands/research.md`

```markdown
# /research — Parallel Online Research Orchestrator

## Description
Deep-dive online research on specific topics, links, or concepts. Spawns parallel agents to investigate from multiple angles, then synthesizes findings into docs/ and vault/.

## Trigger
Use when the user runs `/research` with arguments (topics, URLs, concepts, questions).

---

## Steps

### Step 1: Parse Input & Plan Research
Classify items (URLs, concepts, questions, competitor names). Determine topic name (kebab-case). Read existing context to avoid duplication.

### Step 2: Spawn 2-4 Parallel Research Agents

| User Input | Agents to Spawn |
|---|---|
| Only URLs/links | A (Direct) + D (Link Deep-Dive) |
| A technology/library | A (Direct) + B (Alternatives) + C (Patterns) |
| A concept/approach | A (Direct) + B (Alternatives) |
| A question | A (Direct) + C (Patterns) |
| Mixed | A (Direct) + B or C + D |

**Agent A: Direct Investigation** (always) → docs/research/[TOPIC]/findings.md
**Agent B: Alternatives & Comparisons** → docs/research/[TOPIC]/alternatives.md
**Agent C: Implementation Patterns** → docs/research/[TOPIC]/patterns.md
**Agent D: Link Deep-Dive** → docs/research/[TOPIC]/sources.md

### Step 3: Synthesize into docs/research/[TOPIC]/summary.md
Key Takeaways, Recommendation, Detailed Findings, Impact on Project, Action Items, Sources.

### Step 4: Update CHANGELOG.md
### Step 5: Update Vault (create vault/research/[TOPIC].md, update _index.md, update related notes)
### Step 6: Report to User

## Agent Configuration
- subagent_type: "general-purpose", WebSearch + WebFetch primary tools
- Run all in parallel, synthesize sequentially after completion
```

---

#### `.claude/commands/design-north.md`

```markdown
# /design-north — Design Reference Extractor

## Description
Extract design DNA from a successful website to use as a "north star" reference. Analyzes visual design, layout, components, interactions — produces actionable design reference document.

## Trigger
Use when the user runs `/design-north <url>`.

---

## Execution Protocol

### Phase 1: Setup & Navigate
Get Chrome tab context, create new tab, navigate to URL, wait for load.

### Phase 2: Full-Page Analysis
- Global screenshot (desktop)
- Above-the-fold deep dive (zoom into hero/header)
- Component inventory (navigation, hero, content sections, interactive elements, footer, icons, images)
- Visual design extraction via JavaScript (color palette, typography, spacing, shapes)
- Responsive check (resize to 375px mobile, screenshot, resize back)
- Interaction patterns (hover states, animations, transitions)

### Phase 3: Read Current Project Design Context
Read vault/design/_index.md and relevant design notes.

### Phase 4: Generate Design Reference Document
Output: `docs/design-north/<slugified-site-name>.md`

Structure: Source & Date, Executive Summary, Design DNA (colors, typography, spacing, shapes), Component Catalog (DN-01, DN-02...), Layout Patterns, Responsive Strategy, Interaction & Motion, Suggested Applications (APP-01, APP-02... with source component, target, what to adopt, adaptation notes, effort/impact), Raw Extracted Values.

### Phase 5: Summary
Close tab, report DN-XX count, APP-XX count, instruct to review and run `/design-north-exec`.

## Important Notes
- Take MULTIPLE screenshots — zoom into sections
- Extract REAL values (hex colors, px sizes, font names)
- Every APP-XX must be concrete and actionable
- Analysis only — no implementation
```

---

#### `.claude/commands/design-north-exec.md`

```markdown
# /design-north-exec — Design Reference Implementor

## Description
Apply selected design choices from a `/design-north` analysis. Reads reference doc, presents choices, executes changes using `/frontend-design` skill.

## Trigger
Use when the user runs `/design-north-exec` with arguments.

---

## Execution Protocol

### Phase 1: Load Reference
- "list" or empty → show available references, ask which
- Site name → read reference, extract APP-XX suggestions
- Specific APP-XX IDs → pre-select and skip to Phase 3

### Phase 2: Present Choices
Display all APP-XX suggestions with source, target, effort, impact. Ask user which to implement.

### Phase 3: Implementation Planning
For each selected APP-XX: read full suggestion, find existing code, read design context, create plan. Present plan for approval.

### Phase 4: Execute Changes
Use `/frontend-design` skill, edit existing files, verify with preview tools (snapshot, screenshot, console_logs, inspect). Fix issues. Final screenshot.

### Phase 5: Update Reference Doc
Update status (partially-applied / applied), mark each APP-XX as implemented with date and files.

### Phase 6: Summary
Implemented items, files modified, before/after screenshots, skipped items, follow-up suggestions.

## Important Rules
- Never copy designs verbatim — adapt to project context
- Preserve functionality
- Use `/frontend-design` for significant UI work
- Verify with preview tools
- Incremental (one APP-XX at a time)
- Mobile-first (verify with preview_resize)
```

---

### 2.5: Dev Server Configuration

Create `.claude/launch.json` (adapt to chosen framework):

```json
{
  "version": "0.0.1",
  "configurations": [
    {
      "name": "dev-server",
      "runtimeExecutable": "node",
      "runtimeArgs": ["node_modules/next/dist/bin/next", "dev"],
      "port": 3000,
      "autoPort": true
    }
  ]
}
```

Update the CLAUDE.md dev server name reference to match (e.g., `preview_start` with `dev-server`).

### 2.6: Git Setup

Initialize git if not already done:
```bash
git init
```

Create `.gitignore` appropriate for the stack (node_modules, .env*, .next, etc.).

---

## PHASE 3: FIRST RUN

After scaffolding is complete, guide the user through the first run:

1. **Confirm structure**: Show the user what was created (tree of vault/, docs/, .claude/)
2. **Run `/blueprint foundation`**: This populates the research foundation — competitors, architecture, UX patterns, market analysis
3. **Review PROJECT.md**: Walk through the master project blueprint together
4. **Populate execution plan**: Add Phase 0 tasks to `vault/operations/execution-plan.md` based on the roadmap
5. **First `/wrap-up`**: Create the first handoff note documenting the initialization session

From this point forward, every session follows the protocol:
```
/resume → work → /wrap-up
```

---

## ARCHITECTURE REFERENCE

### Three-Tier Documentation System

```
Tier 1: CLAUDE.md (Project Constitution)
  └── Read by Claude at every conversation start
  └── Contains: stack, conventions, session protocol, architecture decisions

Tier 2: vault/ (Compressed Agent Memory — Obsidian-style)
  └── Read incrementally: _index.md → department → specific note
  └── Contains: 30-60 line compressed notes, wikilinked, YAML frontmatter
  └── Updated every session via /wrap-up

Tier 3: docs/ (Deep Reference)
  └── Read on-demand when vault summary isn't enough
  └── Contains: full research documents, feature specs, implementation plans
  └── Created by /blueprint and /research
```

### Information Flow

```
/blueprint foundation
  └── Creates: docs/foundation/* (Tier 3)
  └── Updates: vault/* (Tier 2)
  └── Informs: CLAUDE.md architecture decisions (Tier 1)

/blueprint <feature>
  └── Creates: docs/features/<name>/* (Tier 3)
  └── Updates: vault/product/features/<name>.md (Tier 2)
  └── Updates: vault/operations/execution-plan.md (Tier 2)

/research <topic>
  └── Creates: docs/research/<topic>/* (Tier 3)
  └── Updates: vault/research/<topic>.md (Tier 2)

/design-north <url>
  └── Creates: docs/design-north/<site>.md (Tier 3)

/design-north-exec <site>
  └── Reads: docs/design-north/<site>.md (Tier 3)
  └── Updates: vault/design/* (Tier 2)

/resume
  └── Reads: vault/operations/execution-plan.md + latest handoff (Tier 2)
  └── Loads: relevant vault department notes (Tier 2)

/wrap-up
  └── Updates: vault/operations/execution-plan.md (Tier 2)
  └── Creates: vault/operations/handoffs/YYYY-MM-DD-NN.md (Tier 2)
  └── Updates: vault/operations/decisions-log.md (Tier 2)
  └── Fills: knowledge gaps in vault (Tier 2)
```

### Session Continuity Model

```
Session N                              Session N+1
─────────                              ───────────
  work                                   /resume
    │                                      │
    ▼                                      ▼
  /wrap-up                             reads execution-plan.md
    │                                      │
    ├── updates execution-plan.md          ├── identifies completed/blocked/unblocked
    ├── updates vault notes                ├── reads latest handoff
    ├── creates handoff note    ────►      ├── loads relevant vault context
    └── commits & pushes                   └── recommends next task
```

### Parallel Agent Pattern

All research commands follow this pattern:
1. Read existing context (avoid duplication)
2. Spawn 2-4 agents in parallel (same message)
3. Each agent uses WebSearch + WebFetch
4. Each agent writes output directly to docs/
5. Wait for all agents to complete
6. Single agent syncs vault with findings

### Vault Note Design Principles

- **Compression**: Each note is 30-60 lines max — designed for agent reading, not human documentation
- **Bidirectional linking**: `depends-on` flows down, `blocks` flows up, `related` flows sideways
- **Incremental loading**: Start with _index.md, drill into departments, then specific notes
- **Status tracking**: Every note has a status field — staleness is visible at a glance
- **Decision traceability**: Decision → vault note → docs/ source (three layers)
- **Session protocol**: Every session reads execution plan + latest handoff, every session creates new handoff

### Execution Plan Design

- Task IDs: `[PHASE].[NUMBER]` (e.g., 0.1, 0.15, 1.3)
- Dependency graph: ASCII diagram showing task flow
- Status columns: ID | Task | Status | Depends On | Blocks
- Sections: Unblocked Now, Blocked, Known Issues (Open/Resolved)
- Recalculated every /wrap-up

### Handoff Note Design

- Filename: `YYYY-MM-DD-NN.md` (NN = session number for that day, zero-padded)
- YAML frontmatter: title, type (handoff), session-date, session-number
- Sections: What Was Done, Decisions Made, What's Next, Blockers, Vault Updates, Notes for Next Session
- Purpose: Bridge between sessions — the single document that /resume reads to know what happened

### Decisions Log Design

- Append-only table: # | Date | Decision | Choice | Rationale | Vault Note
- Every decision links to the vault note it affects
- Updated by /wrap-up and /blueprint runs
- Purpose: Single source of truth for "why" — crucial for understanding trade-offs later

---

## CUSTOMIZATION GUIDE

### Adapting to Your Stack

Replace the default recommendations with your actual choices:
- **Frontend**: Next.js → Nuxt, SvelteKit, Remix, etc.
- **Backend**: Supabase → Firebase, PocketBase, custom API, etc.
- **Deployment**: Vercel → Netlify, Railway, AWS, etc.
- **Payment**: MercadoPago → Stripe, Razorpay, PayPal, etc.
- **Dev server**: Update `.claude/launch.json` for your framework's dev command

### Adapting Vault Departments

The 5 departments (architecture, product, business, design, operations) work for most SaaS projects. Customize as needed:
- **API-heavy project**: Add `api/` department for endpoint documentation
- **Content platform**: Add `content/` department for content strategy
- **Marketplace**: Split `business/` into `supply/` and `demand/`
- **Internal tool**: Replace `business/` with `stakeholders/`

### Adapting Research Agents

The `/blueprint` agent prompts are domain-specific. Customize:
- Agent 1 (Competitors): Replace padel-specific searches with your domain
- Agent 2 (Technical): Replace stack-specific topics with your architecture
- Agent 3 (UX): Replace domain-specific flows with your core interactions
- Agent 4 (Market): Replace market-specific research with your target market

---

## QUICK START CHECKLIST

After Claude reads this file and completes the interview:

- [ ] CLAUDE.md created at project root
- [ ] vault/ structure created with seed _index.md files
- [ ] vault/operations/execution-plan.md created with initial tasks
- [ ] vault/operations/decisions-log.md created with interview decisions
- [ ] docs/ structure created (empty, ready for /blueprint)
- [ ] .claude/commands/ created with all 6 skill files
- [ ] .claude/launch.json created for dev server
- [ ] Git initialized with .gitignore
- [ ] First commit made
- [ ] User instructed to run `/blueprint foundation` as next step
