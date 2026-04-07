---
title: UI/UX Patterns Research
type: foundation-research
last-updated: 2026-04-06
---

# UI/UX Patterns Research

## Executive Summary

For berenstats, the optimal UX direction combines bottom navigation for mobile-first access, card-based progressive disclosure for stats display, and a desaturated purple dark theme (#121212 background, #BB86FC accents). Research from successful amateur sports apps emphasizes simplicity—minimizing taps, thumb-zone optimization, and real-time stat entry with minimal button complexity. Users expect instant access to leaderboards, personalized dashboards, and ESPN-level statistics through interfaces that "fade away" to highlight the action, not the UI.

## Stats Dashboard Patterns

### Leaderboard Design

**Best Practices for Rankings:**
- **Contextual Leaderboards:** Show multiple views across time (daily, weekly, all-time) and category (goals, assists, MVP votes). Make weekly or daily the default view to showcase "latest movers" rather than stagnant all-time standings.
- **User-Centric Display:** Always show where the current user is placed, with players immediately above and below them. This creates achievable goals—users see who they can realistically catch rather than unreachable leaders.
- **Local Competition:** Compare users to similar users (teammates, friends) rather than strangers. The impulse to compete against people you know is much stronger.
- **Visual Hierarchy:** Use clear ranking indicators, bold typography for top positions, and strategic contrast to guide attention to important information.

**Design Elements:**
- Numbered ranks with visual distinction for top 3 positions (podium effect)
- Avatar/photo + name + key stat in a scannable row format
- Color coding or badges for achievements
- "You" indicator with subtle highlighting for current user's position

### Stat Cards

**Information Architecture:**
- Use card-based UI for player profiles and match summaries
- Progressive disclosure: Show primary stats (goals, assists, cards) immediately; hide secondary stats (pass completion, tackles) behind tap/expansion
- Match summary cards should display: score, date, opponent, key events with timestamps
- Player cards: photo, name, position, season totals, recent form indicator

**Layout Patterns:**
- **Horizontal scrolling** for quick stats comparison (swipe between players)
- **Vertical stacking** for detailed season view
- **Grid layout** for team overview (3-4 cards per row on mobile)

**Progressive Disclosure:**
- Use accordions or expand/collapse for detailed breakdowns
- Follow predictable rules: if tapping an arrow expands content in one section, it should work the same everywhere
- Research shows reducing visible complexity at initial interaction increases feature discovery by 34% over time

### Filtering & Sorting UX

**Mobile-First Approach:**
- Place filter controls in thumb-zone (bottom 2/3 of screen)
- Use horizontal tabs for season/match toggles rather than dropdowns
- Implement sticky headers that remain visible during scroll
- Clear visual feedback when filters are active (badge count, color change)

**Sorting Mechanisms:**
- Default sort by most relevant metric (e.g., goals for attackers, saves for goalkeepers)
- Single-tap sort toggle (ascending/descending) on column headers
- "Sort by" button that reveals modal with all options for complex sorting

## Mobile-First Patterns

### Navigation

**Recommended Pattern: Bottom Navigation Bar**

Bottom navigation has emerged as the most effective pattern for mobile apps, especially with larger screens and one-handed use:

**Why Bottom Nav Works:**
- **Thumb Zone Optimization:** The lower portion of the screen is most comfortable for one-handed interaction. Steven Hoober's research shows users naturally interact with this area.
- **Always Visible:** Unlike hamburger menus that bury navigation, bottom bars keep key actions constantly accessible
- **Proven Impact:** Redbooth saw 65% increase in daily active users and 70% jump in session time after switching from hamburger menu to bottom tab bar

**Design Guidelines:**
- Aim for 3-5 primary destinations (more creates cognitive overload, truncates labels)
- Android: 56dp container height, Material Icons, floating elevation or subtle shadow
- iOS: 49pt bar height, SF Symbols, respect safe area insets
- Use icons + short labels for clarity (don't rely on icon-only if meaning isn't universal)
- Highlight active tab with color change and subtle indicator

**Recommended Navigation for berenstats:**
1. **Stats** (home) - Leaderboards and player stats
2. **Matches** - Match logging and history
3. **Team** - Player roster and profiles
4. **Profile** - User settings and preferences

### Touch-Friendly Input

**Stat Entry Optimization:**

**Thumb Zone Design:**
- Position interactive elements within natural thumb reach (lower center of screen)
- Keep primary buttons anchored near the bottom
- Put current input field as close to middle-bottom as possible
- Avoid top corners and far edges

**Touch Target Sizing:**
- Minimum 48×48 pixels (9mm) for all interactive elements
- Larger targets (60×60px) for primary actions
- Sufficient spacing between targets to prevent mistaps
- Follows WCAG accessibility guidelines

**Input Patterns for Sports Stats:**
- **Quick-tap buttons** for common actions (goal scored, assist, yellow card)
- **Number pickers** instead of keyboard input for counts
- **Player selection via swipe** (as seen in Ollie Sports) rather than dropdown menus
- **Stepper controls** (+ / -) for incrementing/decrementing values
- **Visual confirmation** with subtle animation on tap

**Reducing Friction:**
- Minimize typing—use pickers, sliders, and preset options
- Native pickers for dates and times
- Appropriate keyboards (numeric pad for numbers, not full QWERTY)
- Auto-complete for player names
- Smart defaults based on player position/role

**Best Practice from Research:**
- Ollie Sports uses "just 4 buttons" to capture 25+ statistics in Beginner mode
- No clunky menus, no selection dropdowns, no multi-selects
- Swipe to select players, tap to record actions
- One person can track entire match in real-time

### Performance Considerations

**Skeleton Screens:**
- Use for leaderboards and stats lists that load from server
- Match layout structure: rectangles for avatars, lines for text
- Add shimmer/pulse animation (but use CSS transform, not background-position for 60fps)
- Studies show users perceive skeleton-loaded content as loading 50% faster than spinner-loaded content
- Only use if load time exceeds 1 second (faster loads make skeletons annoying)

**Lazy Loading:**
- Load only visible viewport + small buffer
- Implement infinite scroll for long lists (past matches, season archives)
- Defer loading of images until near viewport
- Prioritize critical data (current season) over historical data

**Performance Optimization:**
- Lightweight design elements to maintain instant load during live stat entry
- Cache frequently accessed data (player roster, team info)
- Optimize images (WebP format, responsive sizes)
- Avoid heavy animations during data-intensive operations

## Dark Mode Design

### Color Palette Recommendations

**Purple-Based Dark Theme:**

**Primary Palette:**
- **Background Surface:** `#121212` (near-black, not pure black)
- **Text Primary:** `#E0E0E0` (off-white, not pure white to reduce glare)
- **Text Secondary:** `#CBD5E0` (muted for less critical text)
- **Accent Purple:** `#BB86FC` (Material Design 3 purple, desaturated for dark mode)

**Extended Purple Scale:**
- **Dark Purple (backgrounds):** `#1a0033`
- **Deep Violet:** `#4B0082`
- **Medium Purple:** `#800080`
- **Bright Purple (hover/focus):** `#9B59B6`
- **Light Purple (subtle highlights):** `#E6E6FA`

**Functional Colors:**
- **Success/Goals:** Desaturated green (`#48BB78` instead of bright green)
- **Warning/Yellow Card:** Desaturated amber (`#ECC94B`)
- **Error/Red Card:** Desaturated red (`#F56565`)
- **Info/Neutral:** Desaturated blue (`#63B3ED`)

**Why These Colors:**
- Near-black (#121212) provides depth hierarchy; pure black causes OLED strobing
- Off-white text prevents glare and eye strain
- Desaturating colors by 20-30% eliminates optical vibrations on dark backgrounds
- Purple undertones create luxurious, exclusive feel appropriate for team pride

### Contrast & Accessibility

**WCAG Standards:**
- Minimum contrast ratio: 4.5:1 for normal text, 3:1 for large text (AA level)
- Recommended target: 7:1 for normal text, 4.5:1 for large text (AAA level)
- Google Material Design suggests 15.8:1 for dark surfaces with white text

**Tools for Verification:**
- WebAIM Contrast Checker
- Figma Stark plugin
- Radix Colors (uses modern APCA contrast algorithm)

**Halation Effect Consideration:**
- Users with astigmatism may experience text bleeding on dark backgrounds due to iris dilation
- Use slightly softer white shades (#E0E0E0) instead of pure white to mitigate
- Ensure adequate spacing and font weight for readability

**Focus Indicators:**
- Must remain clearly visible for keyboard navigation
- Use purple accent color (#BB86FC) for focus states
- Minimum 2px outline with sufficient contrast

### Component Styling in Dark Mode

**Cards:**
- Elevated surfaces should be lighter than base (#1E1E1E instead of #121212)
- Use tonal color overlays (subtle purple tint) rather than pure elevation shadows
- Material Design 3: higher elevation = lighter surface (simulates light source)
- Subtle 1px border in slightly lighter shade for definition

**Buttons:**
- Primary action: Filled with accent purple (#BB86FC), dark text
- Secondary action: Outlined with purple, transparent fill
- Tertiary: Text-only purple
- Disabled: 38% opacity of enabled state

**Inputs:**
- Background: Slightly lighter than surface (#1E1E1E)
- Border: Subtle gray (#3D3D3D) normal, purple (#BB86FC) focused
- Label text: Secondary text color (#CBD5E0)
- Error state: Desaturated red with clear messaging

**Data Visualization:**
- Use desaturated accent colors from functional palette
- Avoid pure saturated colors (they vibrate on dark backgrounds)
- Test all chart colors for contrast against #121212
- Grid lines should be subtle (#2D2D2D)

## Data Visualization

### Chart Recommendations

**Chart Types for Soccer Stats:**

**Leaderboards & Rankings:**
- Horizontal bar charts for comparing players (goals, assists, cards)
- Shows values and names together, easy to scan

**Performance Over Time:**
- Line charts for tracking individual player form across matches
- Multiple lines for comparing 2-3 players
- Sparklines for compact trend indicators in stat cards

**Team Statistics:**
- Stacked bar charts for goals + assists combined
- Donut/pie charts for possession, shot distribution (use sparingly)
- Heat maps for player positioning (advanced feature)

**Match Comparison:**
- Grouped bar charts for head-to-head team stats
- Bullet charts for comparing match stats to season averages

**Avoid for Amateur Sports:**
- Complex scatter plots (too analytical for casual users)
- 3D charts (visual distortion, poor mobile rendering)
- Network diagrams (overkill for amateur team context)

### Mobile-Optimized Charts

**Library Recommendations:**

**Chart.js** (Recommended for berenstats)
- **Pros:** Lightweight (~125KB gzipped), Canvas rendering for smooth mobile performance, handles up to 1M data points, simple API
- **Best For:** Quick implementation, common chart types, marketing/stats pages
- **Mobile:** Feels smooth on mobile due to Canvas rendering
- **React Integration:** Use `react-chartjs-2` wrapper

**Recharts**
- **Pros:** Built specifically for React (native components), lightweight (depends only on D3 submodules), SVG rendering, easy theming
- **Best For:** Smaller datasets (1K-5K points), polished visuals, SaaS dashboards
- **Mobile:** SVG touch interactions work well for detailed tooltips
- **Cons:** Not ideal for large datasets or real-time updates

**Victory**
- **Pros:** Cross-platform (web + React Native), nearly identical API for mobile apps, SVG rendering
- **Best For:** If planning native mobile app version in future
- **Cons:** Larger bundle size than Chart.js

**Design Patterns for Mobile Charts:**
- **Responsive sizing:** Charts fill container width, adjust height based on viewport
- **Touch interactions:** Tap to show tooltip, pinch to zoom (if needed)
- **Simplified axes:** Minimal grid lines, rotated labels only when necessary
- **Color coding:** Use purple scale + functional colors for data series
- **Legends:** Position below chart on mobile, avoid overlapping data
- **Loading states:** Use skeleton screens with chart-shaped placeholders

**Performance Tips:**
- Lazy load charts (only render when scrolled into view)
- Limit data points displayed on mobile (aggregate or sample for large datasets)
- Debounce window resize handlers
- Use CSS transforms for animations (60fps), not background-position
- Test on low-end Android devices, not just iPhone

## Card-Based UI Patterns

### Player Card Designs

**Primary Information (Always Visible):**
- Player photo/avatar (circular, 64-80px)
- Full name + position badge
- Key stat based on position (goals for forwards, saves for keeper)
- Season totals summary (matches played, total contribution)

**Secondary Information (Progressive Disclosure):**
- Tap card to expand for detailed stats breakdown
- Match-by-match performance list
- Form indicator (last 5 matches sparkline)
- Achievements/badges earned

**Visual Hierarchy:**
- Photo/name at top for immediate recognition
- Largest number = most important stat (goals, MVP votes)
- Use purple accent for highlighted stats or achievements
- Subtle gradient or card elevation for depth

### Match Summary Cards

**Compact View (List Item):**
- Date + opponent name
- Final score (larger, bold)
- Match outcome indicator (W/L/D with color coding: green/red/gray desaturated)
- Quick stats: team goals, cards shown

**Expanded View (Tap to Open):**
- Detailed timeline of goals, assists, cards
- Player contributions list
- Match statistics comparison (shots, possession if tracked)
- MVP voting results if completed
- Link to full match report

**Layout Considerations:**
- Cards stack vertically in chronological order (most recent first)
- Swipe left/right to access quick actions (edit, delete, share)
- Sticky date headers for long match lists
- Placeholder states for upcoming matches

### Progressive Disclosure Principles

**When to Reveal More:**
- User taps/clicks "See details" or taps card itself
- User scrolls past initial viewport (lazy load extended content)
- User completes prerequisite action (e.g., "Vote for MVP" reveals results)

**Implementation Patterns:**
- **Accordions:** Good for FAQ-style content or settings
- **Expandable cards:** Tap card to grow in place, show details
- **Modal overlays:** Full-screen detail view for complex information
- **Bottom sheets:** Slide up from bottom on mobile (native feel)
- **Tabs:** Switch context within same parent (season stats vs. match history)

**Mobile UX Best Practices:**
- One main question or decision per screen for complex flows
- Use animation to show relationship between summary and detail
- Provide clear "back" or "close" affordance
- Don't nest disclosure more than 2 levels deep
- Gartner research: reducing initial complexity increases feature discovery by 34%

## Voting UX

### Anonymous Voting Flow

**Step-by-Step UX:**

1. **Entry Point:** Clear "Vote for MVP" call-to-action after match conclusion
2. **Voting Interface:**
   - List of eligible players (team roster who played in match)
   - Simple tap-to-select interaction (radio button pattern)
   - Visual feedback on selection (card highlights with purple border)
   - Disabled state for players who didn't play
3. **Review & Confirm:**
   - "You selected [Player Name]" confirmation message
   - "Confirm Vote" button (primary purple) + "Change Selection" (secondary)
4. **Submission:**
   - Loading state during submission
   - Success confirmation: "Your vote has been recorded"
   - Subtle animation (checkmark, confetti for delight)
5. **Post-Vote State:**
   - Voting interface becomes read-only
   - Show aggregate results if policy allows (e.g., after all votes in)
   - "You voted for [Player]" indicator (but don't show to others)

**Anonymity Considerations:**
- Never display individual vote attribution publicly
- Show only totals: "Player X received 8 votes"
- User sees their own vote in their profile, not on public leaderboard
- Confirmation email optional (builds trust without violating privacy)

### Confirmation Patterns for Irreversible Actions

**When to Use Confirmations:**
- Voting (can't change vote after submission based on berenstats requirements)
- Deleting matches or players
- Removing yourself from team roster
- Finalizing season (locks stats)

**Modal Confirmation Pattern:**
```
[Modal Overlay]
Title: "Confirm Your Vote"
Body: "You selected [Player Name] for MVP. You cannot change your vote after submitting."
Actions: [Cancel (secondary)] [Confirm Vote (primary, purple)]
```

**Best Practices:**
- Use clear, non-technical language ("You can't undo this" vs "This action is irreversible")
- Explain consequence: "You cannot change your vote after submitting"
- Make destructive actions require explicit confirmation (not just "OK")
- Use color coding: primary action for safe, red for destructive (delete)
- Don't overuse—only for truly irreversible actions (confirmation fatigue)

**Building Trust Through Design:**
- Educational onboarding: Explain how anonymity works before first vote
- Visual reassurance: Lock icon + "Anonymous" badge on voting interface
- Transparent results: Show vote counts openly, attribution privately
- Consistent behavior: If voting is anonymous, never show who voted for whom

**Vote Feedback Mechanisms:**
- User can see their prior votes in their profile
- "You have already voted in this match" state prevents duplicate votes
- Clear messaging if voting period has ended
- Notification when results are available

## Key UX Principles for berenstats

### 1. Simplicity Over Complexity
Amateur players want to check stats, not learn complex analytics. Follow Ollie Sports' model: capture ESPN-level statistics with minimal buttons. Every feature should pass the "can I use this one-handed while walking" test.

### 2. Thumb-First Design
Place navigation, filters, and primary actions in the bottom 2/3 of the screen. Use bottom navigation bar (3-5 items max). Make touch targets at least 48×48px. Optimize for one-handed use—67% of users hold phones this way.

### 3. Progressive Disclosure
Show only what users need for their current task. Use card-based UI with expand/collapse for details. Reduce initial complexity to increase long-term feature discovery by 34%. Follow predictable patterns: if tapping expands content once, it should work the same everywhere.

### 4. Performance as a Feature
Use skeleton screens for perceived speed (users perceive 50% faster load times). Implement lazy loading for long lists. Optimize for low-end Android devices, not just iPhones. Avoid heavy animations during stat entry—the interface should "fade away" to highlight the action.

### 5. Dark Mode First (Purple Theme)
Use near-black (#121212) not pure black. Desaturate colors by 20-30% for dark backgrounds (accent: #BB86FC). Maintain 4.5:1 contrast ratio minimum. Elevated surfaces should be lighter (Material Design 3 tonal overlays). Test with users who have astigmatism (halation effect).

### 6. Mobile-First, Always Accessible
Design for mobile, adapt up to desktop (not the other way). Support 3-5 tap navigation to any content. Respect platform conventions (iOS safe areas, Android back button). Ensure WCAG AA compliance minimum (AAA preferred).

### 7. Delight Without Distraction
Subtle micro-interactions on button taps (haptic feedback on mobile). Use purple accents strategically for achievements and highlights. Confetti or checkmark animation on MVP vote submission. But keep the focus on stats, not flashy UI—professional sports apps make the interface invisible.

## Sources

### Stats Dashboard & Leaderboard Design
- [User Experience Design for Fantasy Sports Apps: Best Practices (2026 Guide)](https://mickymack533.wixsite.com/the-tech-hub/post/user-experience-design-for-fantasy-sports-apps-best-practices-2026-guide)
- [Leaderboard Design Examples - Mobbin](https://mobbin.com/explore/mobile/screens/leaderboard)
- [Sports App UI Design Template - Uizard](https://uizard.io/templates/mobile-app-templates/sports-app/)
- [Winning Sports App UI Design Tips - Togwe](https://www.togwe.com/blog/sports-app-ui-design/)
- [Leaderboard design pattern - UI Patterns](https://ui-patterns.com/patterns/leaderboard)
- [Top Sports App Features Every Team Needs in 2026 - SportsFirst](https://www.sportsfirst.net/post/top-sports-app-features-every-team-needs-in-2026-sportsfirst)

### Mobile Navigation & Touch-Friendly Input
- [Mobile App Navigation: Patterns, Menu Design and Examples - Aceinfoway](https://www.aceinfoway.com/mobile-app-navigation)
- [Basic Patterns for Mobile Navigation - NN/g](https://www.nngroup.com/articles/mobile-navigation-patterns/)
- [Bottom navigation bar in mobile apps: The complete 2025 guide - AppMySite](https://blog.appmysite.com/bottom-navigation-bar-in-mobile-apps-heres-all-you-need-to-know/)
- [Mobile Navigation UX Best Practices (2026) - Design Studio UI/UX](https://www.designstudiouiux.com/blog/mobile-navigation-ux/)
- [Beyond 'Mobile-Friendly': Designing Thumb-First Forms - Ezpage](https://blog.ezpa.ge/beyond-mobile-friendly-designing-thumb-first-forms-for-on-the-g)
- [Mobile Form Design Best Practices - Social Firm](https://socialfirm.com/blog/mobile-form-design-best-practices/)
- [Designing for Touch: Finger-Friendly UI - Design Shack](https://designshack.net/articles/ux-design/finger-friendly-ui/)
- [Thumb-Friendly Design: Optimizing Mobile UI for One-Handed Use - Medium](https://medium.com/@uxandyouti/thumb-friendly-design-optimizing-mobile-ui-for-one-handed-use-0f4acc446b3f)

### Dark Mode Design
- [In the Spotlight – Principles of Dark UI Design - Toptal](https://www.toptal.com/designers/ui/dark-ui-design)
- [Dark Mode Color Guide: Best Colors for Dark UI Design - DevPalettes](https://devpalettes.com/blog/dark-mode-color-guide/)
- [Dark Mode UI Design: 7 Best Practices - Atmos.style](https://atmos.style/blog/dark-mode-ui-best-practices)
- [10 Dark Mode UI Best Practices - Design Studio UI/UX](https://www.designstudiouiux.com/blog/dark-mode-ui-design-best-practices/)
- [Palette - Material UI](https://mui.com/material-ui/customization/palette/)

### Material Design 3
- [Craft a Dark Theme with Material Design 3 - M3.Material.io](https://m3.material.io/blog/dark-theme-design-tutorial-video)
- [Dark mode - Material UI](https://mui.com/material-ui/customization/dark-mode/)
- [Material Design 3 in Compose - Android Developers](https://developer.android.com/develop/ui/compose/designsystems/material3)
- [How to Design Dark Mode for Your Mobile App - 2026 Guide - Appinventiv](https://appinventiv.com/blog/guide-on-designing-dark-mode-for-mobile-app/)

### Data Visualization
- [Sports Data Visualization: Benefits, Tools & Real Examples - Folio3](https://data.folio3.com/blog/sports-data-visualization/)
- [Driving Sports Performance with Data Visualization - Primathon](https://primathon.in/blog/driving-sports-performance-with-data-visualization/)
- [Sparklines and Spark Charts - FusionCharts](https://www.fusioncharts.com/resources/chart-primers/spark-charts)
- [Top 5 React Chart Libraries for 2026 - Syncfusion](https://www.syncfusion.com/blogs/post/top-5-react-chart-libraries)
- [Best JavaScript Charting Libraries for 2026 - Embeddable](https://embeddable.com/blog/javascript-charting-libraries)
- [ECharts vs. Recharts vs. Chart.js - Average Programmer](https://theaverageprogrammer.hashnode.dev/choosing-the-right-charting-library-for-your-nextjs-dashboard)

### Voting UX
- [Is Online Voting the Next Big Thing? - UX Magazine](https://uxmag.com/articles/is-online-voting-the-next-big-thing)
- [The UX of Electronic Elections - Electpoll Medium](https://electpoll.medium.com/the-ux-of-electronic-elections-db15daf8ad4e)
- [Improving Usability of Swiss Internet Voting - ACM CHI 2020](https://dl.acm.org/doi/10.1145/3313831.3376769)
- [Vote To Promote design pattern - UI Patterns](https://ui-patterns.com/patterns/VoteToPromote)

### Amateur Sports Apps
- [SportEasy - Team Management App](https://www.sporteasy.net/en/teams/)
- [TeamStats - Football Team Management](https://www.teamstats.net/)
- [Ollie Sports - How It Works](https://www.olliesports.com/how-it-works)
- [GameChanger App](https://gc.com/)
- [Wooter Stats Tracking App](https://www.wooterapp.com/stats-tracking-app/)

### Progressive Disclosure & Card-Based UI
- [What is Progressive Disclosure? - IxDF](https://ixdf.org/literature/topics/progressive-disclosure)
- [7 Mobile UX/UI Design Patterns Dominating 2026 - Sanjay Dey](https://www.sanjaydey.com/mobile-ux-ui-design-patterns-2026-data-backed/)
- [Progressive Disclosure design pattern - UI Patterns](https://ui-patterns.com/patterns/ProgressiveDisclosure)
- [Mobile-First UX Patterns: Design Strategies for 2026 - Tensorblue](https://tensorblue.com/blog/mobile-first-ux-patterns-driving-engagement-design-strategies-for-2026)

### Performance & Loading
- [Skeleton Screens 101 - NN/g](https://www.nngroup.com/articles/skeleton-screens/)
- [How Skeleton Screens Reduce Load Times - Mailchimp](https://mailchimp.com/resources/skeleton-screen/)
- [Effective Skeleton Screens - TimKadlec.com](https://timkadlec.com/remembers/2020-11-02-skeleton-screens/)
- [Skeleton Screens vs. Loading Screens - OpenReplay](https://blog.openreplay.com/skeleton-screens-vs-loading-screens--a-ux-battle/)
