# Accessibility Testing Report

**Standards Reference:** WCAG 2.1 Level A / AA  
**Automated Engine:** `axe-core` v4.10.2 via Vitest + React Testing Library (`src/__tests__/accessibility.test.tsx`)  
**Manual / Browser Checks:** Live keyboard navigation, landmark tree, focus visibility, heading outline, ARIA roles, and reduced-motion review at `http://127.0.0.1:4173/`  
**Date:** 2026-12-30  

---

## Automated `axe-core` Result
- **Test File:** `src/__tests__/accessibility.test.tsx`
- **Violations Reported:** **`0`** (3 / 3 automated accessibility tests passed)
- *Note:* `color-contrast` cannot be computed inside JSDOM without a layout engine and was therefore verified manually against the computed palette below.

---

## WCAG & Manual Accessibility Checklist

| Criterion | Status | Verified Details |
| --- | --- | --- |
| **Bypass Blocks (WCAG 2.4.1)** | **PASS** | Added `.ns-skip` (`Skip to main content` -> `#main-content`) as the very first Tab stop (`QA-003`), visually revealed at top-left on `:focus-visible`. |
| **Keyboard Operability & Tab Order (WCAG 2.1.1)** | **PASS** | Refactored 182-cell ContributionHeatmap to proper `role="grid"` -> 7 `role="row"` -> 182 `role="gridcell"` buttons with **roving `tabindex`** (collapsing 182 Tab stops to **1**) and full arrow-key navigation (`QA-002`). Converted `GiantWordmark` to a native `<button>` verified on `Enter`, `Space`, and click (`QA-005`). |
| **Focus Visibility (WCAG 2.4.7)** | **PASS** | Global `:focus-visible { outline: 2px solid #ff5a2e; outline-offset: 3px; }` confirmed visible across links, buttons, skill pills, form inputs, heatmap cells, and giant wordmark. |
| **Heading Hierarchy (WCAG 1.3.1)** | **PASS** | Single `<h1>` (`LOKESH KUMAR.`), single `<h2>` per numbered section (`(01)`–`(06)`), `<h3>` for cards/degrees, and decorative Contact lead converted to `<p className="ns-hd">` eliminating duplicate `<h2>` (`QA-006`). |
| **Landmarks & Accessible Names (WCAG 1.3.1)** | **PASS** | `<header>`, `<nav aria-label="Primary navigation">`, `<main id="main-content">`, `<footer>`, and all 7 `<section>` landmarks explicitly named via `aria-label` or `aria-labelledby` (`QA-006`). |
| **Images & Alt Text (WCAG 1.1.1)** | **PASS** | `<img src="/profile.jpg" alt="Lokesh Kumar S" width={460} height={460} />`; all decorative icons, SVGs, marquee duplicates, and background `<canvas>` marked `aria-hidden="true"`. |
| **Form Labels & Error Announcements (WCAG 3.3.2 / 4.1.3)** | **PASS** | Explicit `<label htmlFor>` elements (`sr-only`) for Name, Email, Message; validation feedback announced via `role="status"` and `aria-live="polite"` toast region. |
| **Color Contrast (WCAG 1.4.3 — Manual Audit)** | **PASS** | `#ece8df` on `#08090a` (~16.5:1), `#e6e6e6` on `#111214` (~15.1:1), `#9a9da3` on `#111214` (~6.7:1), `#ff5a2e` on `#111214` (~6.0:1), `#15120e` on `#ff5a2e` (~6.0:1), `#7b8296` placeholder on `#0e0f11` (~4.9:1). Raised `ScrollRevealText` unlit word opacity from `0.28` to `0.62` (`QA-004`). |
| **Reduced Motion (WCAG 2.3.3)** | **PASS** | `@media (prefers-reduced-motion: reduce)` disables marquee, heatmap twinkle/pulse, giant wordmark scan, and smooth scroll; JS checks disable canvas `requestAnimationFrame`, `GiantWordmark` scramble, and `ScrollRevealText` dimming immediately. |
