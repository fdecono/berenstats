# Dark Theme Implementation Plan

## Prerequisites

Before starting implementation:

- [ ] Light mode Apple Design North complete (APP-01 through APP-07) ✓
- [ ] Tailwind CSS configured with class-based dark mode
- [ ] Shadcn/ui components using CSS variables
- [ ] `lucide-react` installed (for Sun/Moon icons)

---

## Implementation Phases

### Phase 1: Infrastructure (Tasks 2.1-2.3)

Set up the dark mode foundation without visible UI changes.

### Phase 2: CSS Variables (Tasks 2.4-2.5)

Add dark mode color definitions using Apple Design North palette.

### Phase 3: UI Components (Tasks 2.6-2.8)

Create theme toggle and integrate with app.

### Phase 4: Testing & Polish (Tasks 2.9-2.10)

Verify functionality and accessibility.

---

## Task Breakdown

### 2.1 Install next-themes
**File**: `package.json`
**Effort**: 5 min

```bash
npm install next-themes
```

### 2.2 Configure Tailwind Dark Mode
**File**: `frontend/tailwind.config.js`
**Effort**: 5 min

Update configuration:
```javascript
module.exports = {
  darkMode: 'class',
  // ... rest of config
}
```

### 2.3 Add Inline Script to Prevent FOUC
**File**: `frontend/index.html`
**Effort**: 10 min

Add blocking script in `<head>`:
```html
<script>
  (function() {
    const stored = localStorage.getItem('aceup-theme');
    let theme = 'light';
    if (stored === 'dark') theme = 'dark';
    else if (stored === 'light') theme = 'light';
    else if (window.matchMedia('(prefers-color-scheme: dark)').matches) theme = 'dark';
    document.documentElement.classList.add(theme);
  })();
</script>
```

Add `suppressHydrationWarning` to `<html>` tag.

### 2.4 Add Dark Mode CSS Variables
**File**: `frontend/src/index.css`
**Effort**: 20 min

Add `.dark` class with Apple Design North palette:
```css
.dark {
  --background: 0 0% 0%;
  --foreground: 0 0% 100%;
  --card: 225 6% 11%;
  --card-foreground: 0 0% 100%;
  --popover: 225 6% 11%;
  --popover-foreground: 0 0% 100%;
  --primary: 211 100% 52%;
  --primary-foreground: 0 0% 100%;
  --secondary: 225 6% 17%;
  --secondary-foreground: 0 0% 100%;
  --muted: 225 6% 17%;
  --muted-foreground: 240 1% 65%;
  --accent: 225 6% 17%;
  --accent-foreground: 0 0% 100%;
  --destructive: 3 100% 61%;
  --destructive-foreground: 0 0% 100%;
  --border: 225 6% 23%;
  --input: 225 6% 23%;
  --ring: 211 100% 52%;

  /* Dark status colors (brighter) */
  --status-pending: 36 100% 52%;
  --status-confirmed: 211 100% 52%;
  --status-delivered: 142 69% 51%;
  --status-cancelled: 3 100% 61%;
}
```

### 2.5 Update Status Badge Colors for Dark
**File**: `frontend/src/components/ui/badge.jsx`
**Effort**: 10 min

Ensure status badges use CSS variables that work in both modes, or add `dark:` variants.

### 2.6 Create ThemeProvider Component
**File**: `frontend/src/components/theme-provider.jsx` (new)
**Effort**: 10 min

```jsx
import { ThemeProvider as NextThemesProvider } from 'next-themes';

export function ThemeProvider({ children, ...props }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey="aceup-theme"
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
```

### 2.7 Create ThemeToggle Component
**File**: `frontend/src/components/theme-toggle.jsx` (new)
**Effort**: 20 min

```jsx
import { Moon, Sun, Monitor } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('light')}>
          <Sun className="mr-2 h-4 w-4" />
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>
          <Moon className="mr-2 h-4 w-4" />
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>
          <Monitor className="mr-2 h-4 w-4" />
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### 2.8 Integrate Theme System into App
**File**: `frontend/src/App.jsx`
**Effort**: 15 min

1. Wrap app with `ThemeProvider`
2. Add `ThemeToggle` to header
3. Handle mounted state to prevent hydration mismatch

```jsx
import { ThemeProvider } from './components/theme-provider';
import { ThemeToggle } from './components/theme-toggle';

function App() {
  return (
    <ThemeProvider>
      {/* existing app */}
      <header>
        {/* existing header content */}
        <ThemeToggle />
      </header>
    </ThemeProvider>
  );
}
```

### 2.9 Add Shadcn DropdownMenu Component
**File**: `frontend/src/components/ui/dropdown-menu.jsx` (new)
**Effort**: 10 min

Install from Shadcn/ui:
```bash
npx shadcn@latest add dropdown-menu
```

### 2.10 Write Tests
**File**: `frontend/src/__tests__/theme.test.jsx` (new)
**Effort**: 30 min

Test cases:
- Theme toggle renders
- Clicking options changes theme
- localStorage persistence works
- System preference detection

---

## Testing Strategy

### Automated Tests
- Unit test ThemeToggle component
- Integration test theme persistence

### Manual Testing
| Test Case | Light | Dark | System |
|-----------|-------|------|--------|
| Dashboard cards visible | | | |
| Table text readable | | | |
| Status badges distinct | | | |
| Inputs focusable | | | |
| Modal renders correctly | | | |
| No FOUC on reload | | | |

### Accessibility Testing
- Run Lighthouse accessibility audit in both modes
- Check contrast ratios with browser DevTools
- Test keyboard navigation of toggle

---

## Rollout Plan

### Step 1: Feature Branch
Create `feature/dark-theme` branch

### Step 2: Implement in Order
Follow task breakdown 2.1 → 2.10

### Step 3: Visual QA
Test all components in both modes

### Step 4: Accessibility Audit
Verify WCAG AA compliance

### Step 5: Merge
PR to main with before/after screenshots

---

## Execution Plan Tasks

Add these to `vault/operations/execution-plan.md`:

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 2.1 | Install next-themes | not-started | — |
| 2.2 | Configure Tailwind darkMode: class | not-started | 2.1 |
| 2.3 | Add FOUC prevention script | not-started | 2.2 |
| 2.4 | Add dark mode CSS variables | not-started | 2.3 |
| 2.5 | Update status badge colors | not-started | 2.4 |
| 2.6 | Create ThemeProvider | not-started | 2.1 |
| 2.7 | Create ThemeToggle component | not-started | 2.6 |
| 2.8 | Integrate into App.jsx | not-started | 2.6, 2.7 |
| 2.9 | Add DropdownMenu component | not-started | — |
| 2.10 | Write theme tests | not-started | 2.8 |

---

## Estimated Effort

| Phase | Tasks | Time |
|-------|-------|------|
| Infrastructure | 2.1-2.3 | 20 min |
| CSS Variables | 2.4-2.5 | 30 min |
| UI Components | 2.6-2.9 | 55 min |
| Testing | 2.10 | 30 min |
| **Total** | | **~2 hours** |

---

## Success Criteria

- [ ] Three theme options work (Light, Dark, System)
- [ ] Preference persists in localStorage
- [ ] No flash of wrong theme
- [ ] All text meets WCAG AA contrast (4.5:1)
- [ ] Focus indicators visible in both modes
- [ ] System preference changes are detected
- [ ] Keyboard accessible toggle
- [ ] Tests pass
