# Dark Mode Technical Research
**Date**: 2026-04-03
**Project**: Aceup Order Management System
**Stack**: React 19 + Vite + Tailwind CSS + Shadcn/ui

## Table of Contents
1. [Tailwind CSS Dark Mode Configuration](#1-tailwind-css-dark-mode-configuration)
2. [CSS Custom Properties Approach](#2-css-custom-properties-approach)
3. [React Context for Theme State Management](#3-react-context-for-theme-state-management)
4. [localStorage Persistence Patterns](#4-localstorage-persistence-patterns)
5. [prefers-color-scheme Detection](#5-prefers-color-scheme-detection)
6. [Preventing Flash of Wrong Theme (FOUC)](#6-preventing-flash-of-wrong-theme-fouc)
7. [Shadcn/ui Dark Mode Integration](#7-shadcnui-dark-mode-integration)
8. [Recommended Implementation Strategy](#8-recommended-implementation-strategy)

---

## 1. Tailwind CSS Dark Mode Configuration

### 1.1 Class Strategy vs Media Query Strategy

Tailwind CSS supports two dark mode strategies:

**Media Strategy (Default)**
- Uses `prefers-color-scheme` CSS media query
- Automatically detects system dark mode preference
- Zero configuration, works out of the box
- **Limitation**: Users cannot manually override the system preference

**Class Strategy (Recommended for Manual Control)**
- Adds a `.dark` class on a parent element (usually `<html>`)
- Provides full control for manual toggling
- Enables preference persistence via localStorage
- **Note**: Higher specificity than media strategy due to extra class selector

### 1.2 Tailwind Configuration

**For Tailwind v3:**
```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class', // or 'media' for automatic detection
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**For Tailwind v4:**
```css
/* app.css */
@variant dark (&.dark);
```

Tailwind v4 uses a CSS-first configuration approach with the `@variant` directive and `:where()` pseudo-class for zero specificity.

### 1.3 Data-Theme Strategy (Alternative)

Instead of using `.dark` class, use `data-theme` attribute:

```javascript
// tailwind.config.js (v3)
module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  // ...
}
```

**Benefits of data-theme:**
- Clear semantics
- Better for multi-theme scenarios
- Natural integration with Shadcn/ui
- Better for deep CSS variable integration

### 1.4 Combining Both Approaches

Provide three theme options: "system", "light", "dark"
- **system**: Uses `prefers-color-scheme` media query
- **light/dark**: Manual override persisted to localStorage
- Most flexible approach for user experience

---

## 2. CSS Custom Properties Approach

### 2.1 Design Token Architecture

Use a three-layer design token system:

1. **Primitive Tokens**: Raw color values
2. **Semantic Tokens**: Purpose-based tokens (e.g., `primary-color`, `background-surface`)
3. **Component Tokens**: Component-specific tokens

### 2.2 Implementation Pattern

```css
:root {
  /* Light mode (default) */
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96.1%;
  --secondary-foreground: 222.2 47.4% 11.2%;
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --accent: 210 40% 96.1%;
  --accent-foreground: 222.2 47.4% 11.2%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 222.2 84% 4.9%;
  --radius: 0.5rem;
}

.dark {
  /* Dark mode overrides */
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --primary: 210 40% 98%;
  --primary-foreground: 222.2 47.4% 11.2%;
  --secondary: 217.2 32.6% 17.5%;
  --secondary-foreground: 210 40% 98%;
  --muted: 217.2 32.6% 17.5%;
  --muted-foreground: 215 20.2% 65.1%;
  --accent: 217.2 32.6% 17.5%;
  --accent-foreground: 210 40% 98%;
  --destructive: 0 62.8% 30.6%;
  --destructive-foreground: 210 40% 98%;
  --border: 217.2 32.6% 17.5%;
  --input: 217.2 32.6% 17.5%;
  --ring: 212.7 26.8% 83.9%;
}
```

### 2.3 Semantic Background/Foreground Pairs

Shadcn/ui uses semantic pairs:
- **Base token**: Controls surface color (e.g., `--primary`)
- **Foreground token**: Controls text/icon color on that surface (e.g., `--primary-foreground`)

### 2.4 Color Space Considerations

**OKLCH for Tailwind v4** (recommended):
- More perceptually uniform than HSL
- Better color perception matching human vision
- Generates more consistent color scales

**HSL** (traditional):
- Widely supported
- Easier to understand and modify
- Sufficient for most use cases

### 2.5 Browser Support

- CSS Custom Properties: 97%+ global browser support (2026)
- `@property` rule: Supported in all current browsers (2026)
- No practical reason to avoid custom properties in modern web projects

---

## 3. React Context for Theme State Management

### 3.1 Basic ThemeContext Implementation

```jsx
// contexts/ThemeContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({
  theme: 'light',
  setTheme: () => {},
});

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children, defaultTheme = 'system' }) => {
  const [theme, setTheme] = useState(() => {
    // Initialize from localStorage or default
    const stored = localStorage.getItem('theme');
    return stored || defaultTheme;
  });

  useEffect(() => {
    const root = document.documentElement;

    // Remove previous theme classes
    root.classList.remove('light', 'dark');

    let effectiveTheme = theme;

    // Handle 'system' theme
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      effectiveTheme = systemTheme;
    }

    // Apply theme
    root.classList.add(effectiveTheme);

    // Persist to localStorage
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
```

### 3.2 Production-Grade Implementation with TypeScript

```typescript
// contexts/ThemeContext.tsx
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  effectiveTheme: 'light' | 'dark';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

export const ThemeProvider = ({
  children,
  defaultTheme = 'system',
  storageKey = 'app-theme'
}: ThemeProviderProps) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem(storageKey);
    return (stored as Theme) || defaultTheme;
  });

  const [effectiveTheme, setEffectiveTheme] = useState<'light' | 'dark'>(() => {
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme;
  });

  useEffect(() => {
    const root = document.documentElement;

    // Determine effective theme
    let newEffectiveTheme: 'light' | 'dark' = 'light';

    if (theme === 'system') {
      newEffectiveTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } else {
      newEffectiveTheme = theme;
    }

    // Update state
    setEffectiveTheme(newEffectiveTheme);

    // Apply theme to DOM
    root.classList.remove('light', 'dark');
    root.classList.add(newEffectiveTheme);

    // Persist preference
    localStorage.setItem(storageKey, theme);
  }, [theme, storageKey]);

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (e: MediaQueryListEvent) => {
      const newEffectiveTheme = e.matches ? 'dark' : 'light';
      setEffectiveTheme(newEffectiveTheme);
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(newEffectiveTheme);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, effectiveTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
```

### 3.3 Using next-themes (Recommended for Shadcn/ui)

```bash
npm install next-themes
```

```jsx
// App.jsx or main layout
import { ThemeProvider } from 'next-themes';

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {/* Your app */}
    </ThemeProvider>
  );
}
```

**Why next-themes?**
- Zero flash on load (handles SSR properly)
- System theme detection with automatic updates
- Minimal bundle size
- Works with any framework (despite the name)
- Used by Shadcn/ui officially

---

## 4. localStorage Persistence Patterns

### 4.1 Basic Persistence

```javascript
// Save preference
const saveTheme = (theme) => {
  localStorage.setItem('theme', theme);
};

// Load preference
const loadTheme = () => {
  return localStorage.getItem('theme') || 'system';
};

// Clear preference
const clearTheme = () => {
  localStorage.removeItem('theme');
};
```

### 4.2 With Fallback to System Preference

```javascript
const getInitialTheme = () => {
  // Check localStorage first
  const stored = localStorage.getItem('theme');
  if (stored) return stored;

  // Fall back to system preference
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }

  return 'light';
};
```

### 4.3 Error Handling for localStorage

```javascript
const safeLocalStorage = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn('localStorage not available:', error);
      return null;
    }
  },

  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn('localStorage not available:', error);
    }
  }
};
```

### 4.4 Best Practices

1. **Always provide a fallback**: Don't assume localStorage is available (e.g., private browsing)
2. **Use semantic keys**: `app-theme` instead of just `theme`
3. **Persist only user choice**: Don't save resolved 'system' value
4. **Handle quota exceeded errors**: Wrap in try-catch
5. **Values persist across sessions**: Perfect for theme preferences

---

## 5. prefers-color-scheme Detection

### 5.1 CSS Media Query

```css
/* Automatic dark mode based on system preference */
@media (prefers-color-scheme: dark) {
  :root {
    --background: #1a1a1a;
    --foreground: #ffffff;
  }
}
```

### 5.2 JavaScript Detection

```javascript
// Check if user prefers dark mode
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

// Check if user prefers light mode
const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
```

### 5.3 Listening for System Changes

```javascript
const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

// Modern approach
mediaQuery.addEventListener('change', (e) => {
  const newColorScheme = e.matches ? 'dark' : 'light';
  console.log('System theme changed to:', newColorScheme);
  // Update your app's theme
});

// Legacy approach (for older browsers)
mediaQuery.addListener((e) => {
  const newColorScheme = e.matches ? 'dark' : 'light';
  // Update your app's theme
});
```

### 5.4 React Hook for System Preference

```javascript
import { useEffect, useState } from 'react';

export const useSystemTheme = () => {
  const [systemTheme, setSystemTheme] = useState(() => {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (e) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return systemTheme;
};
```

### 5.5 Three-Option Theme System

Provide users with three options:
1. **Light**: Always light mode
2. **Dark**: Always dark mode
3. **System** (default): Follows OS preference and updates automatically

```javascript
const resolveTheme = (userPreference, systemTheme) => {
  if (userPreference === 'system') {
    return systemTheme;
  }
  return userPreference;
};
```

---

## 6. Preventing Flash of Wrong Theme (FOUC)

### 6.1 The Problem

When using SSR or SSG (e.g., Next.js):
- Server doesn't know user's theme preference
- Initial HTML renders with default (usually light) theme
- Dark mode only applies after JavaScript hydration
- User sees a "flash" from light to dark

### 6.2 Solution 1: Inline Blocking Script (Most Effective)

Add a tiny inline script in `index.html` **before** any content renders:

```html
<!DOCTYPE html>
<html lang="en" suppressHydrationWarning>
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vite + React</title>

    <!-- CRITICAL: This script MUST run before any content renders -->
    <script>
      (function() {
        try {
          const storageKey = 'app-theme';
          const stored = localStorage.getItem(storageKey);

          let theme = 'light';

          if (stored === 'dark' || stored === 'light') {
            theme = stored;
          } else if (stored === 'system' || !stored) {
            // Check system preference
            theme = window.matchMedia('(prefers-color-scheme: dark)').matches
              ? 'dark'
              : 'light';
          }

          // Apply theme immediately
          document.documentElement.classList.add(theme);
        } catch (error) {
          // Fail silently
        }
      })();
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

**Why this works:**
- Executes **before** any React rendering
- Synchronously reads from localStorage
- Applies theme class immediately
- No flash because theme is correct from first paint

### 6.3 Solution 2: Using next-themes (Automatic)

```jsx
import { ThemeProvider } from 'next-themes';

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <html suppressHydrationWarning>
        {/* Your app */}
      </html>
    </ThemeProvider>
  );
}
```

**next-themes handles FOUC automatically by:**
- Injecting a similar blocking script
- Managing hydration mismatches
- Providing `suppressHydrationWarning` guidance

### 6.4 Solution 3: CSS Variables + Server-Side Rendering

Send **both** theme's CSS variables in initial HTML:

```css
:root {
  /* Light mode variables */
  --bg-light: #ffffff;
  --text-light: #000000;

  /* Dark mode variables */
  --bg-dark: #1a1a1a;
  --text-dark: #ffffff;
}

/* Default to light */
body {
  background: var(--bg-light);
  color: var(--text-light);
}

/* Dark mode overrides */
.dark body {
  background: var(--bg-dark);
  color: var(--text-dark);
}
```

Then use the inline script to add `.dark` class before first paint.

### 6.5 Common Mistakes to Avoid

1. **Using useEffect for initial theme**: Too late, flash already happened
2. **Not suppressing hydration warnings**: React will complain about mismatches
3. **Reading theme in component render**: Causes hydration mismatch
4. **Not handling localStorage errors**: Private browsing breaks the app

### 6.6 Hydration Mismatch Handling

```jsx
// Add suppressHydrationWarning to html element
<html lang="en" suppressHydrationWarning>
  {/* content */}
</html>
```

```jsx
// Don't render theme toggle until mounted
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) {
  return null; // or a placeholder
}

return <ThemeToggle />;
```

### 6.7 Performance Optimization

- **Minimize DOM manipulations**: Use single class toggle
- **Use CSS variables**: Better than recalculating styles
- **requestAnimationFrame for transitions**: Maintain 60fps
- **Debounce system preference listeners**: Avoid excessive updates

---

## 7. Shadcn/ui Dark Mode Integration

### 7.1 How Shadcn/ui Handles Dark Mode

- Uses semantic CSS variables with background/foreground pairs
- Dark mode works by overriding tokens inside `.dark` selector
- Integrates with `next-themes` for state management
- Uses `attribute="class"` to toggle dark mode

### 7.2 Setup Steps

**Step 1: Install next-themes**

```bash
npm install next-themes
```

**Step 2: Create Theme Provider Component**

```jsx
// components/theme-provider.jsx
import { ThemeProvider as NextThemesProvider } from 'next-themes';

export function ThemeProvider({ children, ...props }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
```

**Step 3: Wrap Your App**

```jsx
// App.jsx
import { ThemeProvider } from './components/theme-provider';

function App() {
  return (
    <ThemeProvider>
      {/* Your app components */}
    </ThemeProvider>
  );
}
```

**Step 4: Configure Tailwind**

```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {},
  },
}
```

### 7.3 CSS Variables Configuration

```css
/* app.css or index.css */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

### 7.4 Theme Toggle Component

```jsx
// components/theme-toggle.jsx
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('light')}>
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### 7.5 Simpler Toggle (Button Only)

```jsx
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
```

### 7.6 Tailwind v4 with Shadcn/ui

For Tailwind v4, Shadcn/ui recommends:

```css
@theme inline {
  /* Your theme configuration */
}

@variant dark (&.dark);
```

Shadcn/ui has updated dark mode colors for better accessibility in v4.

### 7.7 Image and SVG Handling

**SVG with currentColor:**
```jsx
<svg className="text-foreground">
  <path fill="currentColor" />
</svg>
```

**Images with picture element:**
```jsx
<picture>
  <source srcset="dark-logo.png" media="(prefers-color-scheme: dark)" />
  <img src="light-logo.png" alt="Logo" />
</picture>
```

**CSS filters (use cautiously):**
```css
.dark img {
  filter: brightness(0.9) contrast(1.1);
}
```

---

## 8. Recommended Implementation Strategy

### 8.1 For This Project (Aceup Order Management)

**Stack**: React 19 + Vite + Tailwind CSS + Shadcn/ui

**Recommended Approach:**

1. **Use next-themes** for state management (zero FOUC, battle-tested)
2. **Use class strategy** in Tailwind (`darkMode: 'class'`)
3. **Provide three options**: Light, Dark, System
4. **Persist to localStorage** with key `aceup-theme`
5. **Add inline script** to `index.html` to prevent flash
6. **Use Shadcn/ui's CSS variables** approach (already set up)

### 8.2 Implementation Checklist

- [ ] Install next-themes: `npm install next-themes`
- [ ] Configure Tailwind with `darkMode: 'class'`
- [ ] Add dark mode CSS variables to `index.css`
- [ ] Create `ThemeProvider` component wrapping next-themes
- [ ] Add inline script to `index.html` for flash prevention
- [ ] Wrap App with `ThemeProvider`
- [ ] Create `ThemeToggle` component with Shadcn/ui button
- [ ] Add `suppressHydrationWarning` to html tag
- [ ] Test all three modes: Light, Dark, System
- [ ] Test persistence across page reloads
- [ ] Test system preference changes while app is running
- [ ] Verify no flash on initial load
- [ ] Test in different browsers
- [ ] Verify accessibility (keyboard navigation, screen readers)

### 8.3 File Structure

```
frontend/src/
├── components/
│   ├── theme-provider.jsx     # Wraps next-themes
│   ├── theme-toggle.jsx        # Toggle button component
│   └── ui/                     # Shadcn/ui components
├── hooks/
│   └── useTheme.js             # Re-export from next-themes
├── index.css                   # CSS variables for themes
└── App.jsx                     # Wrapped with ThemeProvider
```

### 8.4 Testing Strategy

**Manual Testing:**
1. Toggle between Light/Dark/System modes
2. Reload page in each mode
3. Change system preference while app is running (System mode)
4. Test in private browsing (localStorage unavailable)
5. Test with JavaScript disabled (graceful degradation)

**Automated Testing:**
```javascript
// __tests__/theme.test.jsx
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeToggle } from '@/components/theme-toggle';

describe('Theme System', () => {
  it('renders theme toggle', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  // More tests...
});
```

### 8.5 Accessibility Considerations

1. **Keyboard navigation**: Toggle should be keyboard accessible
2. **Screen reader support**: Use `sr-only` for labels
3. **ARIA attributes**: `aria-label` on toggle button
4. **Color contrast**: Ensure WCAG 2.1 AA compliance in both modes
5. **Reduced motion**: Respect `prefers-reduced-motion`

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### 8.6 Performance Optimization

1. **Lazy load theme toggle**: Only render when needed
2. **Use CSS variables**: Faster than JavaScript style updates
3. **Debounce system preference listener**: Prevent excessive updates
4. **Single class toggle**: `document.documentElement.classList.toggle('dark')`
5. **Disable transitions on change**: `disableTransitionOnChange` in next-themes

### 8.7 Color Palette Recommendations

**For Dark Mode:**
- **Background**: Not pure black (#000), use dark gray (#121212 or #1E1E1E)
- **Text**: Not pure white (#FFF), use light gray (#E0E0E0 or #F5F5F5)
- **Reason**: Prevents uncomfortable halo effects and eye strain

**Contrast Ratios (WCAG 2.1 AA):**
- Normal text: 4.5:1 minimum
- Large text (18pt+): 3:1 minimum
- UI components: 3:1 minimum

### 8.8 Migration Path (If Needed)

If you later need to switch from next-themes to custom implementation:

1. Keep the same CSS variable structure
2. Replace `ThemeProvider` with custom context
3. Add inline script manually
4. Implement system preference listener
5. Test thoroughly for FOUC

---

## Sources

### Tailwind CSS Configuration
- [Tailwind Dark Mode: class vs data-theme Strategy Comparison](https://eastondev.com/blog/en/posts/dev/20260328-tailwind-dark-mode-comparison/)
- [Dark mode - Core concepts - Tailwind CSS](https://tailwindcss.com/docs/dark-mode)
- [Using both media and class for dark mode · tailwindlabs/tailwindcss · Discussion #3644](https://github.com/tailwindlabs/tailwindcss/discussions/3644)

### React Context & State Management
- [Building a Professional Dark Mode System in ReactJS: A Production Implementation Guide](https://medium.com/@sdemian/building-a-professional-dark-mode-system-in-react-a-production-implementation-guide-aaf3b001745e)
- [Dark Mode Toggle in React with Context API](https://www.c-sharpcorner.com/article/dark-mode-toggle-in-react-with-context-api/)
- [Easy Dark Mode Switch with React and localStorage](https://aleksandarpopovic.com/Easy-Dark-Mode-Switch-with-React-and-localStorage/)

### Shadcn/ui Integration
- [Dark Mode - shadcn/ui](https://ui.shadcn.com/docs/dark-mode)
- [Theming - shadcn/ui](https://ui.shadcn.com/docs/theming)
- [Complete Guide to shadcn/ui Installation and Theme Customization with CSS Variables](https://eastondev.com/blog/en/posts/dev/20260326-shadcn-ui-theme-customization/)

### CSS Custom Properties
- [CSS Custom Properties: The Complete Guide for 2026](https://devtoolbox.dedyn.io/blog/css-custom-properties-complete-guide)
- [Dark Mode 2026: Web Design Patterns & Best Practices Guide](https://kyady.com/en/blog/dark-mode-2026-best-practices-elegant-interfaces)
- [Best Practices for Dark Mode in Web Design 2026: Code Examples Included](https://natebal.com/best-practices-for-dark-mode/)

### Preventing FOUC
- [How to Prevent Theme Flash in a React: Instant Dark Mode Switching](https://dev.to/gaisdav/how-to-prevent-theme-flash-in-a-react-instant-dark-mode-switching-o20)
- [Avoid Flash of Default Theme: An Implementation of Dark Mode in React App](https://hangindev.com/blog/avoid-flash-of-default-theme-an-implementation-of-dark-mode-in-react-app)
- [Fixing the dark mode flash issue on server rendered websites](https://blog.maximeheckel.com/posts/switching-off-the-lights-part-2-fixing-dark-mode-flashing-on-servered-rendered-website/)
- [GitHub - pacocoursey/next-themes](https://github.com/pacocoursey/next-themes)

### Browser APIs
- [prefers-color-scheme - CSS - MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme)

---

**Last Updated**: 2026-04-03
**Author**: Technical Research for Dark Mode Implementation
**Project**: Aceup Order Management System
