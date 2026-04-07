# Dark Theme Feature Specification

## Overview

Add dark mode support to the Aceup Order Management System, using Apple's MacBook Pro page as the design north star. The implementation will provide three theme options (Light, Dark, System) with seamless switching, localStorage persistence, and no flash of wrong theme on page load.

**Design Reference**: `docs/design-north/apple-macbook-pro-dark.md`

---

## User Stories

### US-01: System Preference Detection
**As a** user with dark mode enabled on my OS,
**I want** the app to automatically use dark mode,
**So that** I don't have to manually configure it.

**Acceptance Criteria**:
- App detects `prefers-color-scheme: dark` media query
- Dark theme applies automatically on first visit
- Updates when system preference changes while app is open

### US-02: Manual Theme Toggle
**As a** user,
**I want** to manually toggle between light and dark mode,
**So that** I can override my system preference when needed.

**Acceptance Criteria**:
- Toggle button visible in app header
- Three options: Light, Dark, System
- Selection applies immediately
- Visual feedback confirms current mode

### US-03: Preference Persistence
**As a** returning user,
**I want** my theme preference to be remembered,
**So that** I don't have to reconfigure it every visit.

**Acceptance Criteria**:
- Preference stored in localStorage
- Correct theme applied on page load (no flash)
- Persists across browser sessions

### US-04: Accessible Dark Mode
**As a** user with visual accessibility needs,
**I want** the dark mode to maintain proper contrast,
**So that** I can read and use the app comfortably.

**Acceptance Criteria**:
- All text meets WCAG AA contrast (4.5:1)
- Focus indicators visible (3:1 contrast)
- Status colors adjusted for dark backgrounds

---

## Data Model

No database changes required. Theme preference stored client-side only.

```javascript
// localStorage schema
{
  key: "aceup-theme",
  value: "light" | "dark" | "system"
}
```

---

## UI/UX Design

### Theme Toggle Component

**Location**: App header, next to refresh button

**Visual Design**:
- Icon-based toggle: Sun (light) / Moon (dark) with dropdown
- Dropdown shows: Light, Dark, System options
- Current selection highlighted
- Smooth icon transition on mode change

**Interaction**:
- Click icon to open dropdown
- Select option to apply immediately
- Keyboard accessible (Tab, Enter, Space)

### Color Palette (Apple Design North)

**Dark Mode Backgrounds**:
| Token | Hex | Usage |
|-------|-----|-------|
| `--background` | `#000000` | Page background |
| `--card` | `#1C1C1E` | Cards, elevated surfaces |
| `--muted` | `#2C2C2E` | Secondary surfaces |
| `--popover` | `#1C1C1E` | Dropdowns, modals |

**Dark Mode Text**:
| Token | Hex | Usage |
|-------|-----|-------|
| `--foreground` | `#FFFFFF` | Primary text |
| `--muted-foreground` | `#A1A1A6` | Secondary text |

**Dark Mode Accents** (brighter than light mode):
| Token | Hex | Usage |
|-------|-----|-------|
| `--primary` | `#0A84FF` | Action blue |
| `--ring` | `#0A84FF` | Focus ring |
| `--destructive` | `#FF453A` | Error/delete |

**Dark Mode Status Badges**:
| Status | Hex |
|--------|-----|
| Pending | `#FF9F0A` |
| Confirmed | `#0A84FF` |
| Delivered | `#30D158` |
| Cancelled | `#FF453A` |

**Dark Mode Borders**:
| Token | Hex |
|-------|-----|
| `--border` | `#38383A` |
| `--input` | `#38383A` |

### Component Adaptations

**Cards**: Use `--card` background (#1C1C1E), no shadows, subtle border optional

**Tables**:
- Header: Same as card background
- Rows: Transparent or slightly lighter on hover (#2C2C2E)
- Borders: `--border` (#38383A)

**Inputs/Forms**:
- Background: `--muted` (#2C2C2E)
- Border: `--border` (#38383A)
- Text: `--foreground` (#FFFFFF)
- Placeholder: `--muted-foreground` with opacity

**Buttons**:
- Primary: `--primary` (#0A84FF) background, white text
- Secondary: `--muted` background, white text
- Outline: Transparent, `--border` color

---

## API Endpoints

No backend changes required. This is a frontend-only feature.

---

## Edge Cases

### EC-01: localStorage Unavailable
- **Scenario**: User in private browsing or localStorage disabled
- **Behavior**: Default to system preference
- **Fallback**: Light mode if system preference undetectable

### EC-02: System Preference Changes While App Open
- **Scenario**: User switches OS dark mode while app is running
- **Behavior**: If theme is "system", app updates immediately
- **Behavior**: If theme is "light" or "dark", no change

### EC-03: Invalid localStorage Value
- **Scenario**: localStorage contains unexpected value
- **Behavior**: Treat as "system" preference
- **Action**: Reset to valid value

### EC-04: Hydration Mismatch (SSR Concern)
- **Scenario**: Server renders light, client detects dark
- **Behavior**: Inline script in `<head>` prevents this
- **Note**: Vite SPA - less of a concern than Next.js

### EC-05: Images in Dark Mode
- **Scenario**: Light-colored logos/images on dark backgrounds
- **Behavior**: Use CSS filter or swap image sources
- **Decision**: For MVP, rely on transparent PNGs or SVGs with currentColor

---

## Open Questions

### OQ-01: Keyboard Shortcut?
Should we add a keyboard shortcut for theme toggle (e.g., Cmd+Shift+L like Notion)?

**Recommendation**: Phase 2 enhancement, not MVP.

### OQ-02: Transition Animation?
Should theme changes animate smoothly or apply instantly?

**Recommendation**: MVP uses `disableTransitionOnChange` for simplicity. Add 300ms transitions in Phase 2.

### OQ-03: Email Dark Mode?
Should order confirmation emails support dark mode?

**Recommendation**: Out of scope for this feature. Email dark mode is complex and dependent on email clients.

### OQ-04: High Contrast Mode?
Should we offer a high-contrast accessibility variant?

**Recommendation**: Phase 3 enhancement. MVP covers standard light/dark.

---

## Dependencies

### External Libraries
- **next-themes**: Theme state management (~3KB gzipped)
  - Handles localStorage persistence
  - Prevents flash on load
  - System preference detection
  - Works with any React app (despite the name)

### Internal Dependencies
- Tailwind CSS `darkMode: 'class'` configuration
- Shadcn/ui CSS variables (already using)
- `lucide-react` for Sun/Moon icons (already installed)

---

## Testing Requirements

### Unit Tests
- ThemeProvider initializes correctly
- ThemeToggle renders and responds to clicks
- System preference detection works

### Integration Tests
- Theme persists across page reloads
- System preference changes update UI
- All three modes work correctly

### Visual Testing
- Dashboard renders correctly in both modes
- Table contrast meets WCAG AA
- Status badges visible on dark backgrounds
- Focus indicators visible

### Manual Testing Checklist
- [ ] Light mode displays correctly
- [ ] Dark mode displays correctly
- [ ] System mode follows OS
- [ ] Toggle switches modes
- [ ] Preference persists after reload
- [ ] No flash on page load
- [ ] Keyboard accessible toggle
- [ ] All text meets 4.5:1 contrast
- [ ] Focus indicators meet 3:1 contrast

---

## Success Metrics

1. **Zero FOUC**: No flash of wrong theme on any page load
2. **Contrast Compliance**: WCAG AA (4.5:1) for all text
3. **Persistence**: Preference survives browser restart
4. **System Sync**: Theme updates within 100ms of OS change

---

## References

- Design North: `docs/design-north/apple-macbook-pro-dark.md`
- UX Research: `docs/features/dark-theme/ux-research.md`
- Tech Research: `docs/features/dark-theme/tech-research.md`
- Competitor Analysis: `docs/features/dark-theme/competitor-analysis.md`
