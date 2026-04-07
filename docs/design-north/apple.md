# Design North: Apple

## Source & Date
- **URL**: https://www.apple.com/
- **Captured**: 2026-04-03
- **Status**: applied

## Executive Summary

Apple's design DNA centers on radical simplicity: generous whitespace, premium typography (SF Pro), restrained color palette (mostly black/white with blue accents), and hero-focused layouts that let products speak for themselves. The design prioritizes clarity over decoration, using visual hierarchy and consistent interaction patterns to guide users.

---

## Design DNA

### Colors

| Role | Value | Usage |
|------|-------|-------|
| Primary Text | `#1d1d1f` | Headlines, body text |
| Secondary Text | `#86868b` | Captions, meta info |
| Background | `#ffffff` | Main page background |
| Background Alt | `#f5f5f7` | Section backgrounds |
| Link/Action Blue | `#0071e3` | Links, primary buttons |
| iOS System Blue | `#007aff` | App UI, interactive elements |
| Success Green | `#4cd964` | Positive status |
| Warning Yellow | `#ffcc00` | Caution status |
| Error Red | `#ff3b30` | Destructive actions |
| Orange | `#ff9500` | Attention, notifications |
| Purple | `#5856d6` | Special features |
| Pink | `#ff2d55` | Highlights |
| Teal | `#5ac8fa` | Info, secondary accent |
| Divider | `#d2d2d7` | Borders, separators |

### Typography

| Element | Font | Size | Weight | Line Height |
|---------|------|------|--------|-------------|
| Hero H1 | SF Pro Display | 56px | 600 | 1.07 |
| Section H2 | SF Pro Display | 48px | 600 | 1.08 |
| Card H3 | SF Pro Display | 28px | 600 | 1.14 |
| Body Large | SF Pro Text | 21px | 400 | 1.38 |
| Body | SF Pro Text | 17px | 400 | 1.47 |
| Caption | SF Pro Text | 14px | 400 | 1.43 |
| Nav | SF Pro Text | 12px | 400 | 1.33 |

**Font Stack (CSS)**:
```css
font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif;
```

### Spacing

- **Base unit**: 8px
- **Common values**: 8, 16, 24, 32, 48, 64, 80, 96px
- **Section padding**: 80-100px vertical
- **Content max-width**: 980px (narrow), 1200px (standard), 1440px (wide)
- **Card gap**: 16-24px

### Shapes

| Property | Value |
|----------|-------|
| Button radius | 8px (small), 12px (large), 980px (pill) |
| Card radius | 12-18px |
| Input radius | 8px |
| Shadows | `0 2px 10px rgba(0,0,0,0.08)` (subtle) |
| Dividers | 1px solid `#d2d2d7` |

---

## Component Catalog

### DN-01: Navigation Bar
- **What**: Fixed top navigation with logo, product links, search, bag
- **Where**: Top of every page
- **Key traits**:
  - Height: 44px (compact), 48px (expanded)
  - Background: `rgba(255,255,255,0.8)` with backdrop blur
  - Links: 12px uppercase-ish, tight letterspacing
  - Hover: Opacity fade to 0.64
  - Icons: 18x18px, outline style

### DN-02: Hero Section
- **What**: Full-width product showcase with headline and CTAs
- **Where**: Above the fold
- **Key traits**:
  - Full viewport width
  - Large product image (centered)
  - Headline: 56px, centered, 600 weight
  - Subhead: 21px, secondary color
  - CTA pair: "Learn more" (link) + "Buy" (link with chevron)
  - Min-height: 580px

### DN-03: CTA Button Pair
- **What**: Primary + Secondary action links
- **Where**: Hero sections, product cards
- **Key traits**:
  - Primary: Blue text link with chevron `>`
  - Secondary: Blue text link
  - Spacing: 24px between
  - Font: 17px, 400 weight
  - Hover: Underline

### DN-04: Product Card
- **What**: Image + headline + tagline + CTAs
- **Where**: Product grid sections
- **Key traits**:
  - Background: `#f5f5f7` or white
  - Padding: 40-60px
  - Image: Centered, prominent
  - Headline: 28px, 600 weight
  - Tagline: 17px, secondary color
  - CTA: Text link pair at bottom

### DN-05: Stats/Badge Display
- **What**: Key metric with label
- **Where**: Product specs, trade-in values
- **Key traits**:
  - Number: 48px, 600 weight
  - Label: 14px, secondary color
  - Alignment: Center or left
  - Minimal decoration

### DN-06: Footer
- **What**: Multi-column navigation + legal
- **Where**: Page bottom
- **Key traits**:
  - Background: `#f5f5f7`
  - Columns: 5-6 with category headers
  - Links: 12px, secondary color
  - Legal: 12px, lighter gray, top border
  - Padding: 40px vertical

### DN-07: Promo Banner
- **What**: Two-column card with image + text
- **Where**: Mid-page promotions (Trade In, Apple Card)
- **Key traits**:
  - Split layout: 50/50 or 40/60
  - Background: White or light gray
  - Border radius: 18px
  - Height: 500px typical
  - Image: One side, product/lifestyle shot

---

## Layout Patterns

### Grid System
- **Desktop**: 12-column grid, 20px gutter
- **Content width**: 980px (text-heavy), 1200px (cards)
- **Hero**: Full-width, content centered

### Responsive Breakpoints
| Breakpoint | Width | Layout |
|------------|-------|--------|
| Desktop XL | 1440px+ | Full grid |
| Desktop | 1024-1439px | Condensed grid |
| Tablet | 768-1023px | 2-column |
| Mobile | 375-767px | Single column |

### Section Rhythm
- Hero sections: Full viewport
- Content sections: 80-100px padding top/bottom
- Cards: 24px gap

---

## Responsive Strategy

**Mobile (< 768px)**:
- Navigation collapses to hamburger menu
- Hero headlines reduce to 32-40px
- Cards stack vertically
- CTA links become full-width buttons
- Footer columns collapse to accordion
- Images scale proportionally

**Tablet (768-1023px)**:
- 2-column product grid
- Reduced section padding (60px)
- Navigation may remain expanded

---

## Interaction & Motion

### Hover States
- Links: Underline appears, slight opacity change
- Cards: Subtle lift (2px translate + shadow increase)
- Nav items: Fade to 64% opacity

### Animations
- **Duration**: 200-300ms typical
- **Easing**: `cubic-bezier(0.25, 0.1, 0.25, 1)` (ease-out)
- **Page transitions**: Fade, 200ms
- **Scroll**: Parallax on hero images (subtle)

### Loading
- Skeleton screens for images
- Progressive image loading (blur-up)

---

## Suggested Applications

### APP-01: Dashboard Stats Cards
- **Source component**: DN-05 (Stats Display)
- **Target in our app**: Dashboard statistics cards
- **What to adopt**:
  - Large number (48px, 600 weight)
  - Small label below (14px, secondary)
  - Centered alignment
  - Minimal borders, subtle background
- **Adaptation notes**: Use our existing Card component, update typography scale
- **Effort**: Low
- **Impact**: High
- **Implemented**: 2026-04-03
- **Files modified**: `frontend/src/components/Dashboard.jsx`

### APP-02: Orders Table Header
- **Source component**: DN-01 (Navigation) + DN-02 (Hero)
- **Target in our app**: Page header with title and "New Order" CTA
- **What to adopt**:
  - Large page title (32px, 600 weight)
  - CTA button with Apple blue
  - Clean separation from content
- **Adaptation notes**: Simplify current header, add more whitespace
- **Effort**: Low
- **Impact**: Medium
- **Implemented**: 2026-04-03
- **Files modified**: `frontend/src/App.jsx`

### APP-03: Status Badges
- **Source component**: Apple color system
- **Target in our app**: Order status badges
- **What to adopt**:
  - Pending: `#ff9500` (orange)
  - Confirmed: `#007aff` (blue)
  - Delivered: `#4cd964` (green)
  - Cancelled: `#ff3b30` (red)
  - Pill shape (large border-radius)
- **Adaptation notes**: Already using similar colors, refine to match exact Apple palette
- **Effort**: Low
- **Impact**: Medium
- **Implemented**: 2026-04-03
- **Files modified**: `frontend/src/components/ui/badge.jsx`

### APP-04: New Order Modal
- **Source component**: DN-03 (CTA Pattern) + Apple form styling
- **Target in our app**: NewOrderModal component
- **What to adopt**:
  - Input border-radius: 8px
  - Input border: 1px solid `#d2d2d7`
  - Focus ring: Blue `#007aff`
  - Submit button: Solid blue background, white text
  - Cancel: Text link style
- **Adaptation notes**: Update Dialog styling, add focus states
- **Effort**: Medium
- **Impact**: High
- **Implemented**: 2026-04-03
- **Files modified**: `frontend/src/components/ui/input.jsx`, `frontend/src/components/ui/button.jsx`, `frontend/src/components/ui/dialog.jsx`, `frontend/src/components/ui/select.jsx`, `frontend/src/components/NewOrderModal.jsx`

### APP-05: Typography Scale
- **Source component**: Apple typography system
- **Target in our app**: Global typography
- **What to adopt**:
  - Use system font stack with SF Pro fallbacks
  - H1: 32px → 48px (increase)
  - Body: Keep 16-17px
  - Increase line-height (1.4+)
- **Adaptation notes**: Update Tailwind config, may need custom font imports
- **Effort**: Medium
- **Impact**: High
- **Implemented**: 2026-04-03
- **Files modified**: `frontend/src/index.css`, `frontend/tailwind.config.js`

### APP-06: Color System Refinement
- **Source component**: Apple color palette
- **Target in our app**: Tailwind theme configuration
- **What to adopt**:
  - Primary text: `#1d1d1f`
  - Secondary text: `#86868b`
  - Background alt: `#f5f5f7`
  - Accent blue: `#0071e3`
- **Adaptation notes**: Update tailwind.config.js, propagate to components
- **Effort**: Low
- **Impact**: High
- **Implemented**: 2026-04-03
- **Files modified**: `frontend/src/index.css`, `frontend/tailwind.config.js`

### APP-07: Spacing System
- **Source component**: Apple 8px grid
- **Target in our app**: Global spacing
- **What to adopt**:
  - Base unit: 8px
  - Section padding: 48-64px
  - Card gap: 24px
  - More generous whitespace overall
- **Adaptation notes**: Audit current spacing, increase where cramped
- **Effort**: Medium
- **Impact**: Medium
- **Implemented**: 2026-04-03
- **Files modified**: `frontend/src/components/ui/card.jsx`, `frontend/src/components/ui/table.jsx`, `frontend/src/components/OrdersTable.jsx`

---

## Raw Extracted Values

```css
/* Colors */
--color-text-primary: #1d1d1f;
--color-text-secondary: #86868b;
--color-background: #ffffff;
--color-background-alt: #f5f5f7;
--color-accent-blue: #0071e3;
--color-system-blue: #007aff;
--color-success: #4cd964;
--color-warning: #ffcc00;
--color-error: #ff3b30;
--color-orange: #ff9500;
--color-purple: #5856d6;
--color-pink: #ff2d55;
--color-teal: #5ac8fa;
--color-divider: #d2d2d7;

/* Typography */
--font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif;
--font-size-hero: 56px;
--font-size-h2: 48px;
--font-size-h3: 28px;
--font-size-body-large: 21px;
--font-size-body: 17px;
--font-size-caption: 14px;
--font-size-nav: 12px;
--font-weight-semibold: 600;
--font-weight-regular: 400;
--line-height-tight: 1.07;
--line-height-normal: 1.47;

/* Spacing */
--space-base: 8px;
--space-section: 80px;
--space-card-gap: 24px;
--content-max-width: 1200px;
--content-narrow: 980px;

/* Shapes */
--radius-small: 8px;
--radius-medium: 12px;
--radius-large: 18px;
--radius-pill: 980px;
--shadow-subtle: 0 2px 10px rgba(0,0,0,0.08);

/* Transitions */
--transition-fast: 200ms cubic-bezier(0.25, 0.1, 0.25, 1);
--transition-normal: 300ms cubic-bezier(0.25, 0.1, 0.25, 1);
```

---

## Sources

- [Apple Homepage](https://www.apple.com/)
- [Apple Typography HIG](https://developer.apple.com/design/human-interface-guidelines/typography)
- [Apple Color HIG](https://developer.apple.com/design/human-interface-guidelines/color)
- [Apple System Blue #007AFF - ColorIndicator](https://colorindicator.com/color/007AFF)
- [iOS Color Palette - ColorsWall](https://colorswall.com/palette/40133)
- [Apple Design Resources](https://developer.apple.com/design/resources/)

---

*To apply these design patterns, run `/design-north-exec apple`*
