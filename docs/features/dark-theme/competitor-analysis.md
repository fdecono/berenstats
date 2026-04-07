# Dark Mode Competitor Analysis

## Executive Summary

This analysis examines how five leading web applications implement dark mode, focusing on toggle location, color systems, transitions, and unique approaches. Key findings show a trend toward sophisticated color systems (LCH over HSL), smooth View Transitions API animations, and three-option theme selectors (light/dark/system).

---

## 1. GitHub

### Toggle Location & UI
- **Location**: Profile menu → Settings → Appearance
- **Access Pattern**: Upper-right profile picture → Settings → Appearance (left sidebar)
- **Options**: Light, Dark, Dark Dimmed, High Contrast (light/dark), Colorblind themes
- **Sync**: Auto mode follows operating system preference

### Color Palette
- Multiple theme variants (standard dark, dark dimmed for reduced brightness)
- High contrast themes for accessibility
- Colorblind-friendly variants
- Neutral gray-based palette with blue accents

### Transition Effects
- No animated transitions
- Instant theme switching
- Preference stored and persists across sessions

### Unique Approaches
- **Accessibility First**: Multiple theme variants including high contrast and colorblind modes
- **Granular Control**: Dark dimmed option for users sensitive to bright whites/dark blacks
- **Public Request**: Users want toggle without login for anonymous browsing
- **Mobile Parity**: Same settings available in iOS/Android apps

### Implementation Notes
- Uses system preference detection via `prefers-color-scheme`
- Theme preference stored in user settings
- Community requests for non-authenticated dark mode toggle

---

## 2. Linear

### Toggle Location & UI
- **Location**: Profile icon (upper-left) → Settings → Interface and theme → Interface theme
- **Options**: Light, Dark, System, Custom (theme generator)
- **Changes**: Apply immediately without manual save

### Color Palette
- **Revolutionary Approach**: LCH color space instead of HSL
- **Perceptual Uniformity**: Colors with same lightness value appear equally light to human eye
- **Reduced Variables**: 3 variables (base, accent, contrast) generate entire 98-variable theme
- **Auto-Contrast**: Automatic high-contrast themes for accessibility
- **Neutral Focus**: Limited chrome (blue) usage for timeless appearance

### Transition Effects
- Instant switching (no animations documented)
- Smooth experience due to 1:1 color token mapping between modes

### Unique Approaches
- **Dark-First Design**: Gradient-free minimalist interface
- **LCH Color System**: Perceptually uniform color generation
- **Theme Generator**: Custom theme creation with 3 variables
- **Radix UI**: Facilitates runtime theme switching vs. system detection only
- **Paired Color Scales**: Light and dark designed together, not dark adapted from light
- **Auto-Accessibility**: Contrast variable automatically generates high-contrast variants

### Implementation Notes
- Uses Radix UI for theme switching infrastructure
- LCH color space calculations for consistent perceived brightness
- Text/icons darker in light mode, lighter in dark mode for improved contrast

---

## 3. Notion

### Toggle Location & UI
- **Location**: Three dots (top-right) → Settings → Appearance
- **Desktop Shortcut**: Cmd + Shift + L (Mac) / Ctrl + Shift + L (Windows)
- **Mobile**: Three dots → Settings → Appearance section
- **Options**: Light, Dark, System

### Color Palette
- **Recent Change**: Old greyish background → New dark black background
- **Contrast Issues**: Dark grey property text harder to read on black for some users
- **User Feedback**: Mixed reception; some prefer old grey, others love new black
- **Design Tradeoff**: 4 color schemes already complex; keeping old dark mode would slow development

### Transition Effects
- Instant toggle with keyboard shortcut
- No transition animations
- Immediate application across all workspace elements

### Unique Approaches
- **Power User Feature**: Keyboard shortcut for instant theme toggle
- **Workspace vs. Sites**: Separate dark mode settings for app interface vs. published Notion sites
- **System Sync**: Match Notion theme to OS settings option
- **Cross-Device Consistency**: Same three options across desktop, web, and mobile
- **User Statistics**: 76.8% of teams use dark mode (2026 data)

### Implementation Notes
- Multiple color scheme maintenance cited as development bottleneck
- Focus on daytime (light) vs. nighttime (dark) use cases
- Published pages require separate dark mode customization

---

## 4. Stripe Dashboard

### Toggle Location & UI
- **Location**: No native dark mode toggle in main dashboard (as of Sept 2024)
- **Mobile App**: Native dark mode available in iOS app (proof of concept)
- **Connect Embedded**: Customization tool with dark mode preset for embedded components
- **Third-Party**: Browser extensions fill the gap (Chrome/Firefox/Edge)

### Color Palette
- **Connect Components**: Dark mode tokens via customization tool
- **Demo Preset**: Official dark theme preset available
- **Mobile**: `appearance.colorsDark` property for Android elements
- **Extension Approaches**: Cyber Green, High Contrast themes with adjustable brightness/saturation

### Transition Effects
- Not applicable for main dashboard (no native support)
- Mobile app includes smooth transitions
- Browser extensions use various approaches (CSS filters, custom styles)

### Unique Approaches
- **Dashboard Migration Priority**: Responsive design and accessibility prioritized over dark mode
- **Embedded Consistency**: Tools to match dark mode state between site and embedded Stripe components
- **Third-Party Ecosystem**: Community-driven extensions solve dark mode need
- **Simple Inversion**: Some extensions use `filter: invert(1)` CSS approach
- **Selective Darkening**: UserStyles approach with "slightly darkened main content"

### Implementation Notes
- Connect embedded components support dark mode theming
- Mobile payment elements can disable dark mode by setting colorsDark = colorsLight
- Browser extension "Stripe Dark Mode" offers Advanced Mode for fine-tuning

---

## 5. Vercel Dashboard

### Toggle Location & UI
- **Location**: Varies by implementation (Next.js framework dependency)
- **Geist Design System**: Official Theme Switcher component
- **Options**: Light, Dark, System (via Next Themes library)

### Color Palette
- **Geist System**: Modern, minimal color palette
- **Template Support**: Dashboard templates include dark mode and customizable themes
- **Image Optimization**: Leverages Next.js for performance-optimized theme assets

### Transition Effects
- **Major Challenge**: Implementing smooth transitions with App Router + RSC
- **No Flash Requirement**: Correct theme on first render without flash
- **Inline Script**: Theme script in `<head>` runs early to set correct theme
- **Approach Complexity**: Multiple issues/discussions about implementation challenges

### Unique Approaches
- **Framework-First**: Dark mode tied to Next.js ecosystem and capabilities
- **SSR Optimization**: Balance early theme detection with server-side rendering benefits
- **System Override**: User toggle overrides system preference
- **Next Themes Integration**: Leverages library for dynamic switching
- **Media Query Enhancement**: System preference detection as baseline, manual toggle on top

### Implementation Notes
- Inline script approach to prevent flash of wrong theme
- Next Themes library handles persistence and state
- Community challenges with App Router + React Server Components
- Templates include SEO, performance optimization alongside dark mode

---

## Comparative Analysis

| Feature | GitHub | Linear | Notion | Stripe | Vercel |
|---------|--------|--------|--------|--------|--------|
| **Native Support** | Yes | Yes | Yes | Mobile only | Yes |
| **Toggle Location** | Profile > Settings | Profile > Settings | Quick menu | N/A | Component-based |
| **Theme Options** | 6+ variants | 3 + Custom | 3 | N/A | 3 |
| **Keyboard Shortcut** | No | No | Yes | N/A | Varies |
| **Transition Type** | Instant | Instant | Instant | N/A | Configurable |
| **Color System** | RGB/HSL | LCH | RGB/HSL | Custom | RGB/HSL |
| **Accessibility Focus** | High | High | Medium | N/A | Medium |
| **Custom Themes** | No | Yes | No | N/A | Framework-dep |

---

## Key Takeaways

### 1. Toggle Placement Patterns
- **Settings-First**: Most apps place toggle in Settings/Appearance sections
- **Profile Access**: Accessed through profile menu in upper-right or upper-left
- **Power User Shortcuts**: Keyboard shortcuts for frequent switchers (Notion)
- **Immediate Application**: Changes apply instantly without save button

### 2. Theme Option Standard
- **Three Options Minimum**: Light, Dark, System (sync with OS)
- **Accessibility Variants**: High contrast and colorblind modes gaining traction
- **Custom Generation**: Advanced apps offer theme customization (Linear)

### 3. Color System Evolution
- **LCH Over HSL**: Linear leads with perceptually uniform LCH color space
- **Desaturation**: Reduce saturation by ~20 points in dark mode
- **Off-Black Backgrounds**: #0A0A0A to #1E1E1E instead of pure black
- **Off-White Text**: #E0E0E0 to #FFFFFF instead of pure white
- **Depth Through Layers**: Elevation via lighter shades vs. shadows

### 4. Transition Best Practices
- **View Transitions API**: Modern approach for cinematic theme switching (Telegram-style)
- **CSS Custom Properties**: Smooth color interpolation with minimal JavaScript
- **@property Rule**: Define transitions at variable level
- **Performance Target**: 60fps using requestAnimationFrame
- **No Flash Requirement**: Theme must be correct on first render

### 5. Technical Implementation
- **1:1 Token Mapping**: Design light/dark together, not as adaptations
- **System Detection**: `prefers-color-scheme` media query baseline
- **User Override**: Manual toggle supersedes system preference
- **Local Storage**: Persist user choice across sessions
- **SSR Challenges**: Framework-dependent complexity (Next.js App Router)

### 6. Accessibility Considerations
- **Halation Effect**: White text bleeds for users with astigmatism in dark mode
- **Content-Heavy Apps**: Always offer light mode option
- **Contrast Ratios**: LCH enables color swaps without affecting contrast
- **Multiple Variants**: High contrast themes for low vision users

### 7. Market Trends (2026)
- **Adoption Rate**: 87% of users use dark mode regularly
- **User Expectation**: 76.8% of teams enable dark mode (Notion data)
- **Fundamental Feature**: Transitioned from optional to expected
- **Mobile Parity**: Consistent dark mode across web and mobile apps

---

## Recommendations for Order Management Dashboard

### Phase 1: MVP
1. **Three-Option Toggle**: Light, Dark, System (sync with OS)
2. **Settings Placement**: Profile menu → Settings → Appearance
3. **Instant Switching**: No animations initially
4. **localStorage Persistence**: Remember user preference
5. **CSS Custom Properties**: Variable-based color system

### Phase 2: Enhanced
1. **Keyboard Shortcut**: Cmd/Ctrl + Shift + L for power users
2. **Smooth Transitions**: CSS @property rule for color interpolation
3. **LCH Color System**: Migrate to perceptually uniform colors
4. **Desaturation**: Reduce brand colors by 20 points in dark mode
5. **Off-Black Palette**: #121212 background, #E0E0E0 text

### Phase 3: Advanced
1. **View Transitions API**: Cinematic theme switching animations
2. **High Contrast Mode**: Accessibility variant
3. **Custom Theming**: Allow users to set accent colors
4. **Email Compatibility**: Dark mode for order notification emails
5. **Analytics**: Track dark mode adoption rate

### Technical Stack Recommendation
- **Color System**: LCH (like Linear) for perceptual uniformity
- **Storage**: localStorage for persistence
- **Detection**: `prefers-color-scheme` + manual override
- **Framework**: CSS custom properties + React context
- **Animation**: CSS @property initially, View Transitions API later

---

## Sources

### Research Sources
- [GitHub - Dark Mode Toggle Topics](https://github.com/topics/dark-mode-toggle)
- [GoogleChromeLabs - Dark Mode Toggle](https://github.com/GoogleChromeLabs/dark-mode-toggle)
- [GitHub Managing Theme Settings](https://docs.github.com/en/get-started/accessibility/managing-your-theme-settings)
- [Linear Design Systems in Dark Mode](https://chyshkala.com/blog/why-linear-design-systems-break-in-dark-mode-and-how-to-fix-them)
- [How We Redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui)
- [LogRocket - Accessible Linear Design](https://blog.logrocket.com/how-do-you-implement-accessible-linear-design-across-light-and-dark-modes/)
- [How to Use Linear's Dark Mode](https://www.storylane.io/tutorials/how-to-use-linears-dark-mode)
- [Dark Mode Design Best Practices 2026](https://www.tech-rz.com/blog/dark-mode-design-best-practices-in-2026/)
- [Notion Dark Mode Guide 2026](https://super.so/blog/notion-dark-mode-a-comprehensive-guide-2023)
- [How to Make Notion Dark Mode](https://www.storylane.io/tutorials/how-to-make-notion-dark-mode)
- [Stripe Embedded Components Dark Mode](https://docs.stripe.com/connect/embedded-appearance-support-dark-mode)
- [Stripe Dark Mode Extension](https://addons.mozilla.org/en-US/firefox/addon/stripe-dark-mode-dashboard-ui/)
- [Stripe Dashboard Dark Mode Discussion](https://insiders.stripe.dev/t/dashboard-dark-mode/2473)
- [Vercel Theme Switcher (Geist)](https://vercel.com/geist/theme-switcher)
- [Next.js Dark Mode Implementation Discussion](https://github.com/vercel/next.js/discussions/53063)
- [Dark Mode Color Palette Best Practices 2026](https://kyady.com/en/blog/dark-mode-2026-best-practices-elegant-interfaces)
- [Best Practices for Dark Mode in Web Design 2026](https://natebal.com/best-practices-for-dark-mode/)
- [Dark Mode UI Design Best Practices](https://atmos.style/blog/dark-mode-ui-best-practices)
- [LCH is the Best Color Space for UI](https://atmos.style/blog/lch-color-space)
- [Smashing Magazine - Guide to Modern CSS Colors](https://www.smashingmagazine.com/2021/11/guide-modern-css-colors/)
- [Full-page Theme Toggle with View Transitions API](https://medium.com/@AkashHamirwasia/full-page-theme-toggle-animation-with-view-transitions-api-43db0beed341)
- [Shadcn Theme Toggle Button](https://www.shadcn.io/button/theme-toggle)
- [Theme Toggles Collection](https://toggles.dev/)
- [Building Smooth Dark/Light Mode Switch](https://dev.to/web_dev-usman/building-a-smooth-darklight-mode-switch-with-modern-css-features-3jlc)

---

**Document Version**: 1.0
**Last Updated**: 2026-04-03
**Author**: Competitor Research Analysis
**Project**: Aceup Order Management System - Dark Theme Feature
