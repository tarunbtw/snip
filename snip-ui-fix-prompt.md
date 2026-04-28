# Agentic UI Fix Prompt — `snip` URL Shortener (React + Tailwind CSS v4)

## Context & Goal

You are an expert frontend engineer. You will fix **all responsive layout and card alignment issues** in a React + Vite + Tailwind CSS v4 project called **snip** — a URL shortener app. The project uses **shadcn/ui-style card primitives** and **Recharts** for charts.

The full source is available at the path you will be given. Your task is to make targeted, surgical edits across the specified files — **no logic changes, no new features, no dependency changes**.

---

## ⚠️ Visually Confirmed Issues From Screenshots

These issues were **directly observed in browser screenshots** and are the highest priority fixes. Address these FIRST before the responsive fixes below.

### Screenshot 1 — Landing Page

**Problem A: Feature card left column has no left border / cards bleed to viewport edge**
The first column of feature cards ("Detailed Analytics", "Custom Short Codes") renders with NO visible left card border — the cards are flush against the left screen edge. The `<section>` has `px-6` but the `max-w-5xl mx-auto` inner container is not enforcing a minimum left margin on the cards.

Fix: The feature section's inner container must have its own horizontal padding as a safety net:
```jsx
// BEFORE
<div className="max-w-5xl mx-auto">
  <AnimatedSection>
    <div className="text-center mb-16">
// AFTER
<div className="max-w-5xl mx-auto px-2">
  <AnimatedSection>
    <div className="text-center mb-16">
```

**Problem B: Stats section numbers overflow and touch the screen edges**
The `StatCounter` numbers (`10,000+`, `50,000+`) are so large (`text-4xl md:text-5xl`) that on the rendered viewport they push to the very edges of the screen with no horizontal breathing room. The stat section has no `overflow-hidden` and no inner padding guard.

Fix: Add `overflow-hidden` to the stats section and reduce base font size:
```jsx
// In StatCounter component — BEFORE
<div className="text-4xl md:text-5xl font-bold gradient-text">
// AFTER
<div className="text-3xl sm:text-4xl md:text-5xl font-bold gradient-text">
```

Also ensure the stats section has inner padding:
```jsx
// BEFORE
<section className="relative py-20 px-6 border-y border-border/50">
  <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
// AFTER
<section className="relative py-14 md:py-20 px-4 sm:px-6 border-y border-border/50 overflow-hidden">
  <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 px-2">
```

**Problem C: Hero content not respecting horizontal centering — heading appears left-anchored**
The hero `<section>` uses `px-6` but the `max-w-4xl mx-auto text-center` container doesn't have explicit `w-full`. On some viewport widths, the `mx-auto` fails to center because the parent flex/block context doesn't stretch the child to full width.

Fix: Add `w-full` to the hero inner container:
```jsx
// BEFORE
<div className="max-w-4xl mx-auto text-center">
// AFTER
<div className="max-w-4xl mx-auto text-center w-full">
```

**Problem D: Missing top section — Badge and top spacing not visible**
The `pt-32` (128px) hero top padding combined with a fixed navbar means the badge (`Fast, free, and open`) and the very top of the hero section are pushed out of the initial viewport. The navbar is `h-16` (64px), so `pt-32` overshoots by a lot.

Fix: Reduce hero top padding for desktop too (not just mobile):
```jsx
// BEFORE
<section className="relative pt-32 pb-20 px-6">
// AFTER
<section className="relative pt-24 md:pt-28 pb-16 md:pb-20 px-4 sm:px-6">
```

---

### Screenshot 2 — Signup Page

**Problem E: Card is vertically under-centered — enormous empty space above and below**
The signup card sits in the upper-middle of the viewport with massive empty space below (nearly 50% of the viewport is empty black). The `min-h-screen flex items-center justify-center` should center it, but `py-20` top/bottom padding is pushing it off-center on short viewports.

Fix: Use `py-8` instead of `py-20` since flex centering already handles vertical placement:
```jsx
// In Signup.jsx — BEFORE
<div className="min-h-screen flex items-center justify-center px-6 py-20 relative">
// AFTER
<div className="min-h-screen flex items-center justify-center px-4 sm:px-6 py-8 relative">
```

Apply the same to Login.jsx:
```jsx
// In Login.jsx — BEFORE
<div className="min-h-screen flex items-center justify-center px-6 py-20 relative">
// AFTER
<div className="min-h-screen flex items-center justify-center px-4 sm:px-6 py-8 relative">
```

**Problem F: Signup/Login card form labels appear flush to card left edge**
In the screenshot, "Name", "Email", "Password" labels appear to start right at the card border with no visible internal left padding. The `CardContent` `p-6 pt-0` is either being overridden or the `Card` container itself has no overflow guard.

Fix: Ensure the `Card` component has explicit `overflow-hidden` so padding is always respected:
```jsx
// In card.jsx — Card component BEFORE
<div
  ref={ref}
  className={cn("rounded-xl border border-border bg-card text-card-foreground", className)}
  {...props}
/>
// AFTER
<div
  ref={ref}
  className={cn("rounded-xl border border-border bg-card text-card-foreground overflow-hidden", className)}
  {...props}
/>
```

---

## Project Structure (Files You Will Touch)

```
client/src/
├── index.css                          ← global styles + @theme tokens
├── components/
│   └── ui/
│       └── card.jsx                   ← base Card, CardHeader, CardContent primitives
├── components/
│   └── Navbar.jsx                     ← fixed top nav with mobile hamburger
└── pages/
    ├── Landing.jsx                    ← hero, stat counters, feature cards, how-it-works, CTA
    ├── Dashboard.jsx                  ← metric cards, charts, links table, activity feed
    ├── Login.jsx                      ← centered auth card
    └── Signup.jsx                     ← centered auth card
```

**Do NOT modify:** `App.jsx`, `main.jsx`, `vite.config.js`, any server files, any route/logic files.

---

## Existing Design Tokens (Tailwind CSS v4 `@theme`)

```
--color-primary: #E2A336 (amber)
--color-background: #0A0A0A
--color-card: #141414
--color-border: #27272A
--color-muted-foreground: #A8A29E
--radius-lg: 0.75rem
```

Breakpoints follow standard Tailwind: `sm` = 640px, `md` = 768px, `lg` = 1024px.

---

## Full List of Issues to Fix

### 1. `client/src/components/ui/card.jsx`

**Issue:** `CardHeader` and `CardContent` use fixed `p-6` padding regardless of screen size. On small screens (< 400px) this causes internal card content to feel cramped and overflow-prone with no breathing room adjustment.

**Fix:**

- `CardHeader`: change `p-6` → `p-4 sm:p-6`
- `CardContent`: change `p-6 pt-0` → `p-4 pt-0 sm:p-6 sm:pt-0`

---

### 2. `client/src/pages/Landing.jsx`

#### 2a. Hero Section — Top Padding

**Issue:** `pt-32` on all screen sizes pushes the hero far down on small mobile screens and feels excessive on phones.

**Location:** The outermost `<section>` in the Hero block.
```jsx
// BEFORE
<section className="relative pt-32 pb-20 px-6">
// AFTER
<section className="relative pt-20 md:pt-32 pb-16 md:pb-20 px-4 sm:px-6">
```

#### 2b. Hero Heading — Font Size

**Issue:** `text-5xl` on small screens causes the headline to overflow or wrap very tightly on phones ≤ 375px wide.

**Location:** The `<h1>` inside the hero section.
```jsx
// BEFORE
<h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
// AFTER
<h1 className="text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-[1.1] mb-4 md:mb-6">
```

#### 2c. Hero Subheading — Bottom Margin

**Issue:** `mb-12` on the hero paragraph is too much whitespace between the description and the shorten widget on mobile.

**Location:** The `<p>` description paragraph in the hero.
```jsx
// BEFORE
<p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
// AFTER
<p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 md:mb-12 leading-relaxed">
```

#### 2d. ShortenWidget — Input Row on Small Screens

**Issue:** The inner `flex` row inside the shorten widget (input + button in same row) does not wrap on screens narrower than ~380px. The button text "Shorten" gets cut off and the input shrinks below usability.

**Location:** The `<div>` wrapping the flex row inside `ShortenWidget`.
```jsx
// BEFORE
<div className="flex gap-2 p-2 rounded-2xl bg-card border border-border glow-amber">
  <div className="flex-1 flex items-center gap-3 pl-4">
    ...
  </div>
  <Button ... className="rounded-xl px-6 shrink-0">
// AFTER
<div className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl bg-card border border-border glow-amber">
  <div className="flex-1 flex items-center gap-3 pl-4">
    ...
  </div>
  <Button ... className="rounded-xl px-6 sm:shrink-0 w-full sm:w-auto">
```

#### 2e. Stats Section — Grid Columns

**Issue:** `grid-cols-2 md:grid-cols-4` forces a 2-column layout on all mobile widths. On screens ≤ 320px, the stat counters are too cramped with `text-4xl` numbers colliding.

**Location:** The `<div>` wrapping the stats grid.
```jsx
// BEFORE
<div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
// AFTER
<div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
```
Also add padding to the section:
```jsx
// BEFORE
<section className="relative py-20 px-6 border-y border-border/50">
// AFTER
<section className="relative py-14 md:py-20 px-4 sm:px-6 border-y border-border/50">
```

#### 2f. Feature Cards Grid — Intermediate Breakpoint

**Issue:** `grid md:grid-cols-3 gap-5` jumps directly from 1-column (mobile) to 3-column (md+). On tablet-sized screens (640px–767px) a 2-column layout would be much better use of space — currently cards are very wide 1-column blocks on tablets.

**Location:** The feature cards grid `<div>`.
```jsx
// BEFORE
<div className="grid md:grid-cols-3 gap-5">
// AFTER
<div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
```

#### 2g. Features Section — Padding

```jsx
// BEFORE
<section className="relative py-24 px-6">
// AFTER
<section className="relative py-16 md:py-24 px-4 sm:px-6">
```

#### 2h. "How It Works" Steps Grid — Breakpoint

**Issue:** `grid md:grid-cols-3 gap-8` — steps are in a single column until `md`. On `sm` screens (640px+), a row layout looks better.

**Location:** The how-it-works steps grid.
```jsx
// BEFORE
<div className="grid md:grid-cols-3 gap-8">
// AFTER
<div className="grid sm:grid-cols-3 gap-6 md:gap-8">
```

Also fix the section padding:
```jsx
// BEFORE
<section className="relative py-24 px-6 border-t border-border/50">
// AFTER
<section className="relative py-16 md:py-24 px-4 sm:px-6 border-t border-border/50">
```

#### 2i. CTA Card — Internal Padding

**Issue:** `p-12` on all screen sizes makes the CTA card extremely padded on mobile — it pushes all content out of view below the fold.

**Location:** The CTA `<Card>` element.
```jsx
// BEFORE
<Card className="p-12 bg-card/50 border-border/50 relative overflow-hidden">
// AFTER
<Card className="p-6 sm:p-8 md:p-12 bg-card/50 border-border/50 relative overflow-hidden">
```

#### 2j. CTA Button Row — Stack on Mobile

**Issue:** `flex items-center justify-center gap-3` — the two CTA buttons are side-by-side. On small screens, they overlap or make each button too narrow to read comfortably.

**Location:** The CTA section button wrapper `<div>`.
```jsx
// BEFORE
<div className="flex items-center justify-center gap-3">
// AFTER
<div className="flex flex-col sm:flex-row items-center justify-center gap-3">
```

Also in the CTA section wrapper:
```jsx
// BEFORE
<section className="relative py-24 px-6">
// AFTER
<section className="relative py-16 md:py-24 px-4 sm:px-6">
```

---

### 3. `client/src/pages/Dashboard.jsx`

#### 3a. Dashboard Page Padding

**Issue:** `px-6` on all screen sizes. On small mobiles (< 375px) this reduces the usable width noticeably.

**Location:** The outermost dashboard `<div>`.
```jsx
// BEFORE
<div className="min-h-screen pt-20 pb-12 px-6">
// AFTER
<div className="min-h-screen pt-20 pb-12 px-3 sm:px-6">
```

#### 3b. Metric Cards Grid — Column Count

**Issue:** `grid grid-cols-2 lg:grid-cols-4 gap-4` — on mobile (< 375px), 2 column metric cards with `text-3xl` values overflow and the label text wraps awkwardly. No `sm` intermediate step.

**Location:** The metric cards grid `<div>`.
```jsx
// BEFORE
<div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
// AFTER
<div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 md:mb-8">
```

Also in `MetricCard`, the value font size is too large on cramped 2-col mobile:
```jsx
// BEFORE (inside MetricCard component)
<p className="text-3xl font-bold tracking-tight">{value}</p>
// AFTER
<p className="text-2xl sm:text-3xl font-bold tracking-tight">{value}</p>
```

And the icon container can shrink on mobile:
```jsx
// BEFORE
<div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
// AFTER
<div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
```

#### 3c. Charts Row — Missing Tablet Breakpoint

**Issue:** `grid lg:grid-cols-3 gap-4` — the area chart and the browser pie chart both collapse to a single column until `lg` (1024px). On tablets (768px–1023px), this wastes enormous horizontal space and the pie chart looks awkward below the full-width area chart.

**Location:** The charts row grid `<div>`.
```jsx
// BEFORE
<div className="grid lg:grid-cols-3 gap-4 mb-8">
// AFTER
<div className="grid md:grid-cols-3 gap-4 mb-6 md:mb-8">
```

#### 3d. Links Table + Activity — Missing Tablet Breakpoint

**Issue:** Same pattern — `grid lg:grid-cols-3 gap-4` means the "Your Links" table and "Recent Clicks" panel are stacked on tablets. The links table should expand to take space earlier.

**Location:** The bottom grid `<div>`.
```jsx
// BEFORE
<div className="grid lg:grid-cols-3 gap-4">
// AFTER
<div className="grid md:grid-cols-3 gap-4">
```

#### 3e. Links Table — Original URL Column Overflow

**Issue:** `max-w-[240px]` on the original URL cell is too wide on small/medium screens, causing horizontal scroll on the table.

**Location:** Inside `LinksTable`, the `<p>` for original URL.
```jsx
// BEFORE
<p className="text-sm text-muted-foreground truncate max-w-[240px]" title={link.originalUrl}>
// AFTER
<p className="text-sm text-muted-foreground truncate max-w-[140px] sm:max-w-[180px] md:max-w-[240px]" title={link.originalUrl}>
```

#### 3f. Links Table Header — Hide Less Important Columns on Mobile

**Issue:** The table has 5 columns — Short URL, Original URL, Clicks, Created, Actions. On mobile, all 5 columns try to render in a `overflow-x-auto` container, but the result is a horizontally scrolling table that is difficult to use on touch devices.

**Fix:** Hide the "Created" column on small screens using `hidden sm:table-cell` / `hidden sm:block`.

In the `<thead>`:
```jsx
// BEFORE
<th className="text-left text-xs font-medium text-muted-foreground p-4">Created</th>
// AFTER
<th className="hidden sm:table-cell text-left text-xs font-medium text-muted-foreground p-4">Created</th>
```

In each `<tr>` in `<tbody>`, the Created `<td>`:
```jsx
// BEFORE
<td className="p-4 text-sm text-muted-foreground">
  {new Date(link.createdAt).toLocaleDateString()}
</td>
// AFTER
<td className="hidden sm:table-cell p-4 text-sm text-muted-foreground">
  {new Date(link.createdAt).toLocaleDateString()}
</td>
```

#### 3g. Quick Shortener Bar — Padding

**Issue:** The inner shortener `<div>` uses `pl-3` but on mobile the full bar is constrained. Add a responsive min-width guard so the button doesn't collapse.

```jsx
// BEFORE
<Button type="submit" size="sm" disabled={shortening || !url.trim()} className="gap-1.5">
// AFTER
<Button type="submit" size="sm" disabled={shortening || !url.trim()} className="gap-1.5 shrink-0">
```

---

### 4. `client/src/pages/Login.jsx` & `client/src/pages/Signup.jsx`

**Issue:** The centered auth cards use `py-20` which still shows a small top gap on mobile below the fixed navbar (height `h-16` = 64px). The top `py-20` provides 80px of padding — fine for desktop — but on small phones the card can get pushed down awkwardly.

**Location:** The outermost `<div>` in both files.
```jsx
// BEFORE (Login.jsx and Signup.jsx — same fix for both)
<div className="min-h-screen flex items-center justify-center px-6 py-20 relative">
// AFTER
<div className="min-h-screen flex items-center justify-center px-4 sm:px-6 py-16 sm:py-20 relative">
```

---

### 5. `client/src/components/Navbar.jsx`

**Issue:** The mobile menu `<div>` uses `bg-card/95 backdrop-blur-xl` which may render with a slight background glitch on iOS Safari where backdrop-filter is sometimes ignored. Also, no `aria-expanded` or `aria-label` on the hamburger button (accessibility + potential layout issue from screen readers expanding DOM).

**Fix — Add `aria` attributes to mobile toggle button:**
```jsx
// BEFORE
<button
  className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors"
  onClick={() => setMobileOpen(!mobileOpen)}
>
// AFTER
<button
  className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors"
  onClick={() => setMobileOpen(!mobileOpen)}
  aria-expanded={mobileOpen}
  aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
>
```

**Fix — Ensure mobile menu items have proper width on very small screens:**
```jsx
// BEFORE (mobile menu wrapper)
<div className="md:hidden bg-card/95 backdrop-blur-xl border-b border-border px-6 py-4 space-y-2">
// AFTER
<div className="md:hidden bg-card/95 backdrop-blur-xl border-b border-border px-4 sm:px-6 py-4 space-y-2">
```

---

## Summary Table of All Changes

> ⚠️ = Visually confirmed in screenshots — fix FIRST

| File | Location | Change Type |
|---|---|---|
| `card.jsx` | `Card` root div | ⚠️ Add `overflow-hidden` |
| `card.jsx` | `CardHeader` padding | `p-6` → `p-4 sm:p-6` |
| `card.jsx` | `CardContent` padding | `p-6 pt-0` → `p-4 pt-0 sm:p-6 sm:pt-0` |
| `Landing.jsx` | Hero `<section>` | ⚠️ `pt-32` → `pt-24 md:pt-28`, `px-6` → `px-4 sm:px-6` |
| `Landing.jsx` | Hero inner container | ⚠️ Add `w-full` |
| `Landing.jsx` | Features `max-w-5xl` container | ⚠️ Add `px-2` to prevent card left-bleed |
| `Landing.jsx` | Stats `<section>` | ⚠️ Add `overflow-hidden`, `px-4 sm:px-6`, inner `px-2` |
| `Landing.jsx` | `StatCounter` value | ⚠️ `text-4xl` → `text-3xl sm:text-4xl` |
| `Login.jsx` | Page wrapper | ⚠️ `py-20` → `py-8`, `px-6` → `px-4 sm:px-6` |
| `Signup.jsx` | Page wrapper | ⚠️ `py-20` → `py-8`, `px-6` → `px-4 sm:px-6` |
| `Landing.jsx` | Hero `<section>` | `pt-32 px-6` → `pt-20 md:pt-32 px-4 sm:px-6` |
| `Landing.jsx` | Hero `<h1>` | `text-5xl` → `text-3xl sm:text-5xl` |
| `Landing.jsx` | Hero description `<p>` | `mb-12` → `mb-8 md:mb-12` |
| `Landing.jsx` | `ShortenWidget` inner flex | `flex` → `flex flex-col sm:flex-row`, button `w-full sm:w-auto` |
| `Landing.jsx` | Stats `<section>` padding | `py-20 px-6` → `py-14 md:py-20 px-4 sm:px-6` |
| `Landing.jsx` | Stats grid | `gap-8` → `gap-6 md:gap-8` |
| `Landing.jsx` | Features `<section>` | `py-24 px-6` → `py-16 md:py-24 px-4 sm:px-6` |
| `Landing.jsx` | Feature cards grid | `grid md:grid-cols-3` → `grid sm:grid-cols-2 md:grid-cols-3` |
| `Landing.jsx` | How-it-works `<section>` | `py-24 px-6` → `py-16 md:py-24 px-4 sm:px-6` |
| `Landing.jsx` | How-it-works steps | `grid md:grid-cols-3` → `grid sm:grid-cols-3` |
| `Landing.jsx` | CTA `<section>` padding | `py-24 px-6` → `py-16 md:py-24 px-4 sm:px-6` |
| `Landing.jsx` | CTA `<Card>` | `p-12` → `p-6 sm:p-8 md:p-12` |
| `Landing.jsx` | CTA button row | `flex` → `flex flex-col sm:flex-row` |
| `Dashboard.jsx` | Page wrapper | `px-6` → `px-3 sm:px-6` |
| `Dashboard.jsx` | Metric cards grid | `grid-cols-2 lg:grid-cols-4` → adds `gap-3 sm:gap-4` |
| `Dashboard.jsx` | `MetricCard` value text | `text-3xl` → `text-2xl sm:text-3xl` |
| `Dashboard.jsx` | `MetricCard` icon box | `w-10 h-10` → `w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0` |
| `Dashboard.jsx` | Charts row grid | `lg:grid-cols-3` → `md:grid-cols-3` |
| `Dashboard.jsx` | Links+Activity grid | `lg:grid-cols-3` → `md:grid-cols-3` |
| `Dashboard.jsx` | Links table URL column | `max-w-[240px]` → `max-w-[140px] sm:max-w-[180px] md:max-w-[240px]` |
| `Dashboard.jsx` | Links table Created column | Add `hidden sm:table-cell` to `<th>` and `<td>` |
| `Dashboard.jsx` | Shorten button | Add `shrink-0` |
| `Login.jsx` | Page wrapper | `px-6 py-20` → `px-4 sm:px-6 py-16 sm:py-20` |
| `Signup.jsx` | Page wrapper | Same as Login.jsx |
| `Navbar.jsx` | Hamburger button | Add `aria-expanded` and `aria-label` |
| `Navbar.jsx` | Mobile menu wrapper | `px-6` → `px-4 sm:px-6` |

---

## Execution Instructions for the Agent

1. **Read each file** listed above before making any edits. Use exact string matching for replacements — the codebase uses JSX with Tailwind class strings.

2. **Make all changes as targeted string replacements** — do not rewrite entire files or components.

3. **Do not change** any logic, state management, API calls, imports, component names, or prop names.

4. **Validate your edits mentally** by checking:
   - Does every grid have a mobile-first base column count?
   - Does every `px-*` value have a `sm:px-*` counterpart where the base is smaller?
   - Are all fixed large paddings (`p-12`, `pt-32`) guarded with responsive modifiers?
   - Do flex rows that contain a button fall back to `flex-col` on mobile?

5. **After all edits**, do a final pass on `Dashboard.jsx` and confirm the three grid sections (`metric cards`, `charts row`, `links+activity row`) each have correct breakpoints: mobile-1col or 2col → md/lg multi-col.

6. **Do not run the dev server** or install dependencies — only file edits are required.

---

## Expected Outcome After Fixes

| Screen | Landing Hero | Feature Cards | Dashboard Metrics | Charts | Links Table |
|---|---|---|---|---|---|
| 320px (XS) | Single col, readable h1 | 1 col | 2 col, smaller values | 1 col stacked | 3 cols (hides Created) |
| 375px (mobile) | Single col | 1 col | 2 col | 1 col stacked | 3 cols |
| 640px (sm) | Larger heading | 2 col | 2 col | 1 col stacked | 4 cols |
| 768px (md) | Full hero | 3 col | 2 col | 3 col side-by-side | 5 cols full |
| 1024px (lg) | Full hero | 3 col | 4 col | 3 col side-by-side | 5 cols full |
