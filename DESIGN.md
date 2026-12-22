# Design System — Rizky Sendiko ("The Kotlin Specialist")

This document defines the visual language, design tokens, typography, layout structure, motion system, and component patterns extracted from the `new-sendiko` codebase.

---

## 1. Design Philosophy

The interface follows a **sharp-edged architectural** aesthetic:
- **Zero border radius**: Surfaces, buttons, inputs, cards, and scrollbars use crisp `0px` corners (`border-radius: 0`).
- **Hairline structural separation**: Sections, ledgers, and matrices are organized with `1px` hairline borders (`#dbd7e8`) and `1px` CSS grid gaps (`gap-px bg-[var(--border-hairline)]`) rather than heavy drop shadows.
- **Chromatic contrast**: Deep obsidian-violet (`#130B2E`) and royal purple (`#4D2DB7`) heroes/anchors contrast with a cool lavender-tinted off-white canvas (`#f7f6fb`), pure white surfaces (`#ffffff`), and high-visibility signal yellow (`#e8b50d`) accents.
- **Strict typographic hierarchy**: Display headings use `Space Grotesk` with tight tracking, while body copy uses `Plus Jakarta Sans` locked to a 3-size body scale.

---

## 2. Color Tokens

Defined in `app/globals.css` (`:root` and `@theme`):

| Token | CSS Variable | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas** | `--bg-canvas` | `#f7f6fb` | Page background, form input resting background, scrollbar track |
| **Surface** | `--bg-surface` | `#ffffff` | Cards, ledgers, specification panels, sticky navbar |
| **Surface Muted** | `--bg-surface-muted` | `#efedf7` | Skeleton loaders, inactive tab hover states |
| **Ink Primary** | `--ink-primary` | `#120f1d` | Primary headings, body emphasis, dark button text on yellow |
| **Ink Muted** | `--ink-muted` | `#4e4a60` | Descriptions, metadata labels, inactive nav links |
| **Border Hairline** | `--border-hairline` | `#dbd7e8` | Card borders, section dividers, table/ledger rules |
| **Border Strong** | `--border-strong` | `#120f1d` | High-contrast structural borders |
| **Brand Purple** | `--brand-purple` | `#4d2db7` | Primary interactive brand color, active tabs, links, text selection |
| **Brand Purple Deep** | `--brand-purple-deep` | `#24125e` | Link hover state (`hover:text-[#24125E]`) |
| **Brand Purple Dark** | `--brand-purple-dark` | `#130b2e` | Footer, closing CTA band, portrait plate, admin sidebar |
| **Brand Yellow** | `--brand-yellow` | `#e8b50d` | Primary hero/CTA button, brand square mark, accent rules |
| **Brand Yellow Hover** | `--brand-yellow-hover` | `#f3c42b` | Hover state for primary yellow CTAs |

### Additional Surface & Gradient Values
- **Chromatic Hero Gradient**: `bg-gradient-to-br from-[#4D2DB7] via-[#341A8C] to-[#190C47]`
- **Showcase Media Placeholder**: `#160D35` (4:3 project card frame), `#1A0F42` (portrait plate fallback)
- **Purple Button Hover**: `#3A2093` (used on `ContactForm` submit button)
- **Status Feedback**:
  - Success banner: `bg-[#F3F0FC]` with `border-l-[3px] border-l-[#4D2DB7]`
  - Error banner: `bg-rose-50` with `border-l-[3px] border-l-rose-700`, `text-rose-950` / `text-rose-800`
- **Dark Surface Borders & Hairlines**: `border-white/10`, `border-white/15`, `border-white/20`, `border-white/30`

---

## 3. Typography

Configured in `app/layout.tsx` via `next/font/google` and mapped in `app/globals.css`.

### Font Families
- **Display (`--font-display`)**: `Space Grotesk` (weights: `500`, `600`, `700`) — used for wordmark, headings, card titles, and tabular numbers/display marks.
- **Body (`--font-sans`)**: `Plus Jakarta Sans` (weights: `400`, `500`, `600`, `700`) — used for all body copy, labels, navigation, and metadata.

### Type Scale
The body system is locked to **3 core sizes** (`--text-heading`, `--text-body`, `--text-sm`), while page/hero `<h1>` titles scale responsively:

| Role / Utility | Font | Size | Line Height | Letter Spacing | Weight |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Home Hero `<h1>`** | `font-display` | `clamp(2.35rem, 7.2vw, 6.25rem)` | `0.95` | `-0.04em` | `700` |
| **Case Study Hero `<h1>`** | `font-display` | `clamp(2.5rem, 5.5vw, 4.5rem)` | `1.0` | `-0.04em` | `700` |
| **Subpage Header `<h1>`** | `font-display` | `clamp(2.25rem, 4.6vw, 3.75rem)` | `1.02` | `-0.04em` | `700` |
| **`.type-heading`** | `font-display` | `clamp(1.625rem, 2.4vw, 2rem)` | `1.15` | `-0.03em` | `700` |
| **`.type-body`** | `font-sans` | `1rem` (`16px`) | `1.65` (base `body`: `1.6`) | normal | `400`–`700` |
| **`.type-sm`** | `font-sans` | `0.875rem` (`14px`) | `1.5` | normal | `400`–`600` |
| **Navbar Wordmark** | `font-display` | `1.25rem` (`20px`) | `1` | `-0.03em` | `700` |

### Typographic Conventions
- **Tabular Numbers**: `.tabular-nums` (`font-variant-numeric: tabular-nums`) is applied to dates, download counts, test coverage percentages, skill counts, and years of experience.
- **Measure**: Prose blocks are constrained with `max-w-[46ch]` to `max-w-[65ch]`.
- **Text Selection**: `selection:bg-[#4D2DB7] selection:text-white`.

---

## 4. Layout & Grid System

- **Container**: `max-w-7xl mx-auto px-5 sm:px-8 lg:px-12`
- **12-Column Asymmetric Splits**:
  - Home Hero lower stage: `lg:col-span-7` (intro + CTA) / `lg:col-span-5` (portrait plate overlapping the hero bottom edge with `lg:-mb-24`).
  - Lead Project Showcase: `lg:col-span-7` (4:3 media) / `lg:col-span-5` (details).
  - Case Study Detail: `lg:col-span-8` (main content) / `lg:col-span-4 lg:sticky lg:top-24` (specification ledger).
  - Contact Split: `lg:col-span-5` (profile card) / `lg:col-span-7` (contact form).
  - Work Experience Ledger: `md:col-span-4` (company, dates, location) / `md:col-span-8` (role, description, bulleted achievements).
- **Hairline Matrix Grids**:
  - Skills 4-column matrix: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)]`
  - Education / Challenge-Solution / Features 2-column grid: `grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]` with `bg-white` children.
- **Architectural Grid Overlay**: `.architectural-grid` applies a `72px × 72px` subtle white grid (`rgba(255, 255, 255, 0.06)`) over dark/chromatic hero and fallback media surfaces.
- **Chromatic Top Structural Rule**: Footer and Admin Sidebar open with a `4px` (`h-1`) 12-column split bar: `col-span-9 bg-[#4D2DB7]` + `col-span-3 bg-[#E8B50D]` (or `8 / 4` in Admin).

---

## 5. Motion & Animation System

Defined in `app/globals.css` and `components/Reveal.tsx`:

- **Primary Easing Curve**: `--ease-architectural: cubic-bezier(0.22, 1, 0.36, 1)`
- **Above-the-Fold Hero Animations** (play immediately on mount, never stuck at `opacity: 0`):
  - `.hero-reveal` (`heroSlowReveal`): `900ms` translateY `26px → 0` + opacity `0 → 1`. Staggered via inline `animationDelay` (`60ms`, `100ms`, `120ms`, `300ms`, `420ms`).
  - `.hero-line-reveal` (`heroLineReveal`): `1050ms` `scaleX(0 → 1)` from `left center` (used on the `2px` yellow hero divider rule at `220ms` delay).
- **Scroll-Triggered Reveals (`<Reveal />`)**:
  - Uses `IntersectionObserver` (`threshold: 0.08`, `rootMargin: '0px 0px -32px 0px'`) and reveals immediately if `rect.top < window.innerHeight * 0.96`.
  - `.reveal-block`: `900ms` opacity + `translate3d(0, 28px, 0)` → `0`.
  - `.reveal-line`: `1000ms` `scaleX(0 → 1)` from `left center`.
- **Interactive Hover Transitions**:
  - Card image zoom: `transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]`.
  - Card bottom yellow accent bar: `h-[3px] bg-[#E8B50D] scale-x-0 origin-left transition-transform duration-500 group-hover:scale-x-100`.
  - Color/border transitions: `duration-200` or `duration-300`.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables smooth scrolling, keyframe animations, and reveal transitions, forcing elements to `opacity: 1` and `transform: none`.

---

## 6. Component Patterns

### Navigation (`components/Navbar.tsx`)
- **Height**: `h-18` (`72px`).
- **Adaptive Mode**:
  - On chromatic hero pages (`/` and `/projects/[slug]`), `fixed top-0` with transparent background and white text while `window.scrollY <= 28` and mobile menu is closed.
  - On scroll or standard pages, `sticky top-0` (or `fixed` scrolled) with `bg-white/95 backdrop-blur-md border-b border-[var(--border-hairline)]`.
- **Brand Mark**: `w-3.5 h-3.5 bg-[#E8B50D]` square + `Rizky Sendiko` wordmark.
- **Active Link Indicator**: `2px` bottom bar (`bg-[#E8B50D]` over hero, `bg-[#4D2DB7]` on light surface) animating with `scale-x-100` / `scale-x-0`.
- **Mobile Drawer**: Full-width white panel with `divide-y divide-[var(--border-hairline)]` and a `w-2.5 h-2.5 bg-[#E8B50D]` active square.

### Buttons & Controls
- **Primary Hero / Dark-Surface CTA**: `px-7 py-3.5` (or `py-4`) `bg-[#E8B50D] hover:bg-[#F3C42B] text-[#120F1D] font-semibold type-body` with trailing `→`.
- **Primary Light-Surface Submit Button**: `px-7 py-3.5 bg-[#4D2DB7] hover:bg-[#3A2093] text-white font-semibold type-body`.
- **Segmented Filter Tabs** (`app/projects/page.tsx`): `inline-flex flex-wrap border border-[var(--border-hairline)] bg-white divide-x divide-[var(--border-hairline)]`. Active tab uses `bg-[#4D2DB7] text-white`; inactive uses `text-[var(--ink-muted)] hover:bg-[var(--bg-surface-muted)]`.

### Cards & Data Displays
- **Project Card (`components/ProjectCard.tsx`)**:
  - `bg-white border border-[var(--border-hairline)] hover:border-[#4D2DB7]`.
  - Top `aspect-[4/3]` media frame on `#160D35` with bottom `3px` yellow hover rule.
  - Body (`p-6 sm:p-7`) with platform label (`text-[#4D2DB7]`), status label, title, 3-line clamped description, slash-separated skills (` / `), and bottom hairline footer with download count or architecture + `View case study →`.
- **Skill Row (`components/SkillCard.tsx`)**:
  - Hairline-separated list row (`py-3 border-b border-[var(--border-hairline)] last:border-b-0`).
  - Featured skills include a vertical yellow indicator (`w-1.5 h-4 bg-[#E8B50D]`) and `font-semibold`.
  - Right-aligned `yearsOfExp` in `tabular-nums`.
- **Top-Accented Panels**:
  - Category columns, challenge/solution blocks, specification ledger, and contact cards use a `3px` top border (`border-t-[3px]`) in either `#4D2DB7` or `#E8B50D`.
  - Closing CTA band and empty-state callouts use a left accent border (`border-l-[4px] border-l-[#E8B50D]` or `border-l-[3px]`).

### Forms (`components/ContactForm.tsx`)
- Sharp-edged inputs (`px-4 py-3`) resting on `bg-[var(--bg-canvas)]` with `border-[var(--border-hairline)]`, transitioning to `focus:border-[#4D2DB7] focus:bg-white focus:outline-none`.

### Footer (`components/Footer.tsx`)
- Full-bleed `#130B2E` surface with the `4px` chromatic top rule (`#4D2DB7` / `#E8B50D`), 12-column upper band (bio + hire status / Navigation / Connect), and bottom copyright + location bar.

### Admin Shell (`app/admin/(dashboard)/AdminSidebarClient.tsx`)
- Uses the same `--bg-canvas` (`#f7f6fb`) workspace and `#130B2E` obsidian-violet `w-64` sidebar with the chromatic top rule.
- Active sidebar link: `bg-[#4D2DB7] text-white border-l-[3px] border-l-[#E8B50D]`.
