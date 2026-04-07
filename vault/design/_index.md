---
title: Design System
type: index
category: design
status: not-started
last-updated: 2026-04-06
---

# Design System

## Design Principles
1. **Mobile-first** — Teammates check stats on phones
2. **Dark mode only** — Dark purple hue aesthetic
3. **Minimal** — No clutter, data speaks for itself
4. **Fast** — Quick access to key stats

## UX Principles
1. **Simplicity Over Complexity** — ESPN-level stats with minimal buttons
2. **Thumb-First Design** — Bottom nav, 48x48px targets, one-handed optimization
3. **Progressive Disclosure** — Show only what's needed, expand for details
4. **Performance as Feature** — Skeleton screens, lazy loading, <0.5s return visits
5. **Dark Mode First** — #121212 background, desaturated colors for dark UI
6. **Mobile-First, Always Accessible** — WCAG AA minimum, respect platform conventions
7. **Delight Without Distraction** — Subtle micro-interactions, focus on stats not flashy UI

## Color Palette (Dark Purple Theme)

| Token | Value | Usage |
|-------|-------|-------|
| `bg-surface` | `#121212` | Main background (near-black, not pure black) |
| `bg-elevated` | `#1E1E1E` | Cards, elevated surfaces |
| `text-primary` | `#E0E0E0` | Main text (off-white to reduce glare) |
| `text-secondary` | `#CBD5E0` | Muted text |
| `accent-purple` | `#BB86FC` | Primary actions, highlights (Material Design 3) |
| `success` | `#48BB78` | Goals, positive states |
| `warning` | `#ECC94B` | Yellow cards |
| `error` | `#F56565` | Red cards, errors |

**Rationale**:
- Near-black (#121212) provides depth without OLED strobing
- Off-white text prevents glare and eye strain
- Desaturated colors (20-30% less) prevent optical vibrations on dark backgrounds
- 4.5:1 contrast ratio minimum (WCAG AA)

## Navigation
**Bottom Navigation Bar** (3-5 items max):
- Thumb-zone optimized (lower 2/3 of screen)
- Always visible (no hamburger menu)
- Recommended tabs: Stats | Matches | Team | Profile
- 48x48px touch targets minimum

**Rationale**: Redbooth saw 65% increase in DAU after switching from hamburger menu to bottom nav

## Components

### Stat Cards
- **Card-based UI** for players and matches
- **Progressive disclosure**: Primary stats visible, tap to expand for details
- **Horizontal bars** for leaderboards
- **Sparklines** for performance trends
- **Modal confirmations** for irreversible actions (MVP voting)

### Data Visualization
- **Chart.js** for mobile performance (Canvas rendering, ~125KB gzipped)
- Horizontal bar charts for player comparisons
- Line charts for performance trends
- Sparklines for compact indicators

### Voting UX
- Simple tap-to-select (radio button pattern)
- Purple border highlight on selection
- Modal confirmation: "You can't change your vote after submitting"
- Success animation (checkmark, subtle confetti)
- Anonymous results: Show totals only, never attribution

## Typography
- System fonts for performance (San Francisco on iOS, Roboto on Android)
- 16px minimum for body text (mobile readability)
- Bold weight for rankings, scores, key metrics

## Design References
See `docs/design-north/` for inspiration extracted from reference sites

## Reference Materials
- See `docs/design-north/` for inspiration files

## Related Notes
- [[../product/_index|Product Overview]]
- [[../architecture/_index|Architecture]]
