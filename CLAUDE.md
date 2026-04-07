# CLAUDE.md — berenstats

## Project
Football team stats tracker — matches, players, goals, assists, cards, and MVP voting. Solo dev. Worldwide market.

**Stack**: React + Vite, Go backend, PostgreSQL, Google OAuth, AWS Lightsail, PWA-ready.

**Current Phase**: Phase 0 — MVP (Player management, match logging, stats list, MVP voting)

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
- English for all code and documentation
- kebab-case for file and directory names
- Vault notes use `[[wikilink]]` format for cross-references
- Vault notes use YAML frontmatter
- Feature statuses: `not-started` | `researched` | `specced` | `in-progress` | `done` | `blocked`
- Architecture statuses: `proposed` | `decided` | `implemented` | `deprecated`
- **UI work**: Always use `/frontend-design` skill when creating or updating UI components/pages. Read `vault/design/` notes for design system context before implementing. **After implementing**, verify with preview tools: start the dev server, then use `preview_snapshot`, `preview_inspect`, `preview_console_logs`, and `preview_screenshot` to confirm the UI renders correctly, has no console errors, and matches the design intent. Fix any issues found before marking the task as done.

## Design Direction
- **Dark mode only** — dark purple hue
- **Mobile-first** — teammates will check stats on phones
- Reference `docs/design-north/` for design inspiration

## Key Architecture Decisions
[Populated after /blueprint foundation — leave empty initially]

## Documentation
- `vault/` — Compressed, agent-optimized knowledge base (read this first)
- `docs/foundation/` — Full research documents (deep reference)
- `docs/features/<name>/` — Feature specs and implementation plans
- `docs/foundation/PROJECT.md` — Master project blueprint
