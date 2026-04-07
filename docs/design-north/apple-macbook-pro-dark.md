# Design North: Apple MacBook Pro (Dark Theme)

## Source & Date
- **URL**: https://www.apple.com/macbook-pro/
- **Captured**: 2026-04-03
- **Status**: applied (2026-04-04)
- **Purpose**: Dark mode implementation reference

## Executive Summary

Apple's MacBook Pro page exemplifies premium dark theme design: pure black (#000000) base background with elevated surfaces using subtle gray tones (#1C1C1E, #2C2C2E). Text uses high-contrast white (#FFFFFF) for primary content and muted grays (#86868B, #A1A1A6) for secondary. The design creates depth through elevation rather than shadows, with lighter backgrounds indicating higher z-index.

---

## Design DNA

### Colors — Dark Mode Backgrounds

| Role | Value | Usage |
|------|-------|-------|
| Base Background | `#000000` | Primary page background, edge-to-edge sections |
| Elevated Primary | `#1C1C1E` | Cards, modals, elevated surfaces |
| Elevated Secondary | `#2C2C2E` | Nested elements, secondary cards |
| Elevated Tertiary | `#3A3A3C` | Deeply nested elements, fills |
| Surface Subtle | `#161618` | Subtle elevation on pure black |
| Surface Light | `#212124` | Alternative elevated surface |

### Colors — Dark Mode Text

| Role | Value | Usage |
|------|-------|-------|
| Primary Label | `#FFFFFF` | Headlines, important text |
| Secondary Label | `#EBEBF5` (99% opacity) | Body text, descriptions |
| Tertiary Label | `#EBEBF5` (60% opacity) | Captions, metadata |
| Quaternary Label | `#EBEBF5` (30% opacity) | Disabled, placeholder |
| Muted Gray | `#86868B` | Secondary info, timestamps |
| Subtle Gray | `#A1A1A6` | Tertiary info, hints |

### Colors — Dark Mode Accents

| Role | Value | Usage |
|------|-------|-------|
| Action Blue | `#0A84FF` | Links, primary buttons (brighter than light mode) |
| System Blue | `#007AFF` | Alternative blue accent |
| Success Green | `#30D158` | Positive status (brighter) |
| Warning Orange | `#FF9F0A` | Caution status (brighter) |
| Error Red | `#FF453A` | Destructive, errors (brighter) |

### Colors — Dark Mode Separators & Borders

| Role | Value | Usage |
|------|-------|-------|
| Separator | `#38383A` | Dividers, table borders |
| Separator Opaque | `#545458` (65% opacity) | Subtle dividers |
| Border Subtle | `#3D3D3F` | Card borders, input borders |

### Typography on Dark

Same font stack as light mode, but with adjusted colors:
- **Primary text**: Pure white `#FFFFFF`
- **Secondary text**: Off-white with reduced opacity
- **Headings**: White, semibold, same size scale

### Spacing

Same as light mode Apple design:
- Base unit: 8px
- Section padding: 80-100px vertical
- Card padding: 24px

### Shapes — Dark Mode Adjustments

| Property | Value |
|----------|-------|
| Card shadows | None or very subtle glow |
| Button shadows | None (rely on background contrast) |
| Border radius | Same as light (8px buttons, 12px cards) |
| Focus ring | `#0A84FF` with glow effect |

---

## Component Catalog

### DN-01: Dark Navigation Bar
- **What**: Fixed navigation on dark background
- **Where**: Top of page
- **Key traits**:
  - Background: `#000000` or `rgba(0,0,0,0.8)` with backdrop blur
  - Text: White/gray links
  - No visible border (blends with dark content)
  - Blur effect: `backdrop-filter: blur(20px)`

### DN-02: Dark Hero Section
- **What**: Full-width hero on black background
- **Where**: Above the fold
- **Key traits**:
  - Background: Pure black `#000000`
  - Headline: White `#FFFFFF`, large (56-80px)
  - Subhead: Gray `#86868B`
  - Product images: High contrast, dramatic lighting

### DN-03: Dark Card/Surface
- **What**: Elevated content container
- **Where**: Throughout page
- **Key traits**:
  - Background: `#1C1C1E` (elevated from black)
  - Border: None or `1px solid #3D3D3F`
  - Border radius: 12px
  - No drop shadow (uses color elevation)

### DN-04: Dark Table
- **What**: Data table on dark background
- **Where**: Order listings
- **Key traits**:
  - Background: `#000000` or `#1C1C1E`
  - Header: Slightly lighter or same
  - Row hover: `#2C2C2E`
  - Borders: `#38383A`
  - Text: White primary, gray secondary

### DN-05: Dark Form Inputs
- **What**: Text inputs, selects on dark
- **Where**: Modal forms
- **Key traits**:
  - Background: `#1C1C1E` or `#2C2C2E`
  - Border: `1px solid #3D3D3F`
  - Text: White `#FFFFFF`
  - Placeholder: `#6C6C70`
  - Focus: Blue ring with subtle glow

### DN-06: Dark Buttons
- **What**: Action buttons on dark
- **Where**: CTAs, form actions
- **Key traits**:
  - Primary: `#0A84FF` background, white text
  - Secondary: `#2C2C2E` background, white text
  - Outline: Transparent, `#3D3D3F` border
  - Hover: Slight brightness increase

### DN-07: Dark Status Badges
- **What**: Status indicators on dark
- **Where**: Order status column
- **Key traits**:
  - Same vibrant colors as light mode
  - Slightly brighter for dark contrast
  - White text remains

---

## Layout Patterns

### Elevation Model
Apple's dark mode uses **elevation through color** rather than shadows:

| Elevation | Background | Use Case |
|-----------|------------|----------|
| Base (0) | `#000000` | Page background |
| Elevated (1) | `#1C1C1E` | Cards, modals |
| Elevated (2) | `#2C2C2E` | Nested cards, dropdowns |
| Elevated (3) | `#3A3A3C` | Deeply nested, fills |

### Contrast Requirements
- Primary text on base: 21:1 (white on black)
- Secondary text on base: ~7:1
- Ensure WCAG AA compliance (4.5:1 minimum)

---

## Interaction & Motion

### Hover States (Dark)
- Cards: Background lightens to next elevation
- Buttons: Slight brightness increase (filter: brightness(1.1))
- Links: Underline appears, same blue

### Focus States (Dark)
- Ring color: `#0A84FF`
- Ring style: `0 0 0 3px rgba(10, 132, 255, 0.5)` (glow effect)

### Transitions
- Same timing as light mode: 200-300ms ease-out
- Background color transitions for hover states

---

## Suggested Applications

### APP-01: Dark Mode CSS Variables
- **Source component**: All DN-XX
- **Target in our app**: `frontend/src/index.css` (`.dark` class)
- **What to adopt**:
  - `--background`: `#000000`
  - `--foreground`: `#FFFFFF`
  - `--card`: `#1C1C1E`
  - `--muted`: `#2C2C2E`
  - `--muted-foreground`: `#A1A1A6`
  - `--border`: `#38383A`
  - `--primary`: `#0A84FF` (brighter blue)
  - `--ring`: `#0A84FF`
- **Effort**: Low
- **Impact**: High

### APP-02: Dark Mode Toggle Component
- **Source component**: DN-01
- **Target in our app**: New toggle in header
- **What to adopt**:
  - Sun/moon icon toggle
  - Persist preference in localStorage
  - Respect `prefers-color-scheme` media query
- **Effort**: Medium
- **Impact**: High

### APP-03: Dark Navigation Styling
- **Source component**: DN-01
- **Target in our app**: App header
- **What to adopt**:
  - Transparent/blur background on dark
  - White text
  - No border on dark
- **Effort**: Low
- **Impact**: Medium

### APP-04: Dark Card Elevation
- **Source component**: DN-03
- **Target in our app**: Dashboard cards, table container
- **What to adopt**:
  - `#1C1C1E` card background
  - Remove shadows on dark (use elevation)
  - Subtle border `#3D3D3F`
- **Effort**: Low
- **Impact**: High

### APP-05: Dark Table Styling
- **Source component**: DN-04
- **Target in our app**: OrdersTable component
- **What to adopt**:
  - Dark backgrounds
  - `#38383A` row borders
  - `#2C2C2E` row hover
- **Effort**: Low
- **Impact**: Medium

### APP-06: Dark Form Inputs
- **Source component**: DN-05
- **Target in our app**: Input, Select, Dialog
- **What to adopt**:
  - Dark input backgrounds
  - Light text
  - Adjusted placeholder color
  - Blue focus glow
- **Effort**: Medium
- **Impact**: High

### APP-07: System Preference Detection
- **Source component**: Best practice
- **Target in our app**: App initialization
- **What to adopt**:
  - `@media (prefers-color-scheme: dark)`
  - Auto-detect system preference
  - Allow manual override
- **Effort**: Low
- **Impact**: High

---

## Raw Extracted Values

```css
/* Dark Mode Backgrounds */
--dark-background-base: #000000;
--dark-background-elevated-1: #1C1C1E;
--dark-background-elevated-2: #2C2C2E;
--dark-background-elevated-3: #3A3A3C;
--dark-background-subtle: #161618;

/* Dark Mode Text */
--dark-label-primary: #FFFFFF;
--dark-label-secondary: rgba(235, 235, 245, 0.6);
--dark-label-tertiary: rgba(235, 235, 245, 0.3);
--dark-label-muted: #86868B;
--dark-label-subtle: #A1A1A6;

/* Dark Mode Accents (brighter than light) */
--dark-accent-blue: #0A84FF;
--dark-accent-green: #30D158;
--dark-accent-orange: #FF9F0A;
--dark-accent-red: #FF453A;

/* Dark Mode Borders */
--dark-separator: #38383A;
--dark-border: #3D3D3F;
--dark-input-border: #48484A;

/* Dark Mode Fills */
--dark-fill-primary: #787880;
--dark-fill-secondary: #636366;
--dark-fill-tertiary: #48484A;
--dark-fill-quaternary: #3A3A3C;
```

---

## Sources

- [Apple Dark Mode HIG](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- [Apple Color HIG](https://developer.apple.com/design/human-interface-guidelines/color)
- [Apple Dark Mode Color Palette](https://www.color-hex.com/color-palette/99159)
- [Dark Color Cheat Sheet - Sarunw](https://sarunw.com/posts/dark-color-cheat-sheet/)
- [iOS Dark Mode Implementation - NSHipster](https://nshipster.com/dark-mode/)

---

*To apply these dark theme patterns, run `/design-north-exec apple-macbook-pro-dark`*
