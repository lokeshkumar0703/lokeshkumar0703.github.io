# Phase 9 — Responsive Issue Register

All 8 responsive defects discovered during the 19-viewport baseline audit, documented with root causes, implemented fixes, and verified post-fix retest evidence.

---

**Issue ID:** RESPONSIVE-001

**Affected section:** Navigation (Mobile Menu Drawer)

**Device/viewport:** `667 × 375`, `812 × 375` (Mobile Landscape)

**Severity:** Critical

**Problem:** Opening the mobile navigation drawer on short-height landscape screens rendered `.ns-menu` from `y=76px` to `y=432.8px` (overflowing the `375px` viewport height by `57.8px`), clipping `CONTACT` and pushing `QUICK JUMP / CTRL K` completely off-screen with no scroll mechanism.

**Expected result:** The mobile navigation drawer stays strictly within the visible viewport height with internal vertical scrolling so every link and command remains reachable in landscape orientation.

**Root cause:** `.ns-menu` had `position: fixed; top: 76px;` with no `max-height` or `overflow-y: auto`.

**Fix implemented:** Added `max-height: calc(100dvh - 88px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))`, `overflow-y: auto`, `overscroll-behavior: contain`, safe-area offsets, and `min-height: 44px` on drawer items in `src/styles/portfolio.css`.

**Retest result:** Pass (`667×375` & `812×375`: drawer bounded at `y=76..363.2px <= 375px`; scrolling inside drawer brings `CONTACT` and `QUICK JUMP` cleanly into view).

**Screenshot evidence:** Before: `step_23_shot_1.png` · After: `step_67_shot_4.png`

---

**Issue ID:** RESPONSIVE-002

**Affected section:** Navigation (Floating Pill Bar)

**Device/viewport:** `320 × 568` (Small Mobile)

**Severity:** High

**Problem:** At `320px` width, the `Menu` button extended to `x=311.2px`, overflowing `14.4px` past the right border (`x=296.8px`) of the rounded `.ns-nav` pill and colliding with the scrollbar edge.

**Expected result:** All navbar items (`LK`, `LOKESH`, `Hire me`, `Menu`) remain strictly contained inside the rounded `.ns-nav` pill with comfortable right-side padding.

**Root cause:** Fixed horizontal paddings and gaps in `.ns-nav`, `.ns-logo`, `.ns-hire`, and `.ns-mb` summed to `~299px` inside a `288.8px` pill container at `320px`.

**Fix implemented:** Added a `@media (max-width: 374px)` refinement tightening `.ns-nav` gap (`6px`), `.ns-logo` monogram (`34px`) & brand size (`0.8125rem`), `.ns-nav-actions` gap (`5px`), and button padding (`0 10px`).

**Retest result:** Pass (`320×568`: `.ns-nav` pill right edge `296.8px`, `Menu` button right edge `288.0px` — `8.8px` inside border, `0px` overflow).

**Screenshot evidence:** Before: `step_8_shot_1.png` · After: `step_67_shot_1.png`

---

**Issue ID:** RESPONSIVE-003

**Affected section:** Hero Section

**Device/viewport:** `320 × 568`, `360 × 800`, `375 × 812`, `390 × 844`, `412 × 915`, `430 × 932`, `600 × 960`

**Severity:** High

**Problem:** `.ns-hero-body` rendered with `0px` horizontal padding (`x=0`), causing `LOKESH KUMAR.`, the tagline, stack metadata, and CTA buttons to touch the left viewport edge and scrollbar across all 6 mobile viewports.

**Expected result:** Hero content aligns horizontally with `.ns-wrap` (`clamp(18px, 5vw, 56px)` horizontal padding) across every viewport.

**Root cause:** `.ns-hero-body` declared shorthand `padding: 36px 0 44px;` after `.ns-wrap`, overriding `.ns-wrap`'s horizontal padding with `0`.

**Fix implemented:** Replaced `.ns-hero-body` shorthand with `padding-top: 32px; padding-bottom: 40px;` and updated `.ns-wrap` to `width: 100%; padding-inline: clamp(18px, 5vw, 56px);` in `src/styles/portfolio.css`.

**Retest result:** Pass (`320px`: `h1.x=18px`; `360px`: `18px`; `375px`: `18.75px`; `412px`: `20.6px`; `600px`: `30px` — exact `.ns-wrap` alignment).

**Screenshot evidence:** Before: `step_8_shot_1.png`, `step_13_shot_2.png` · After: `step_67_shot_1.png`, `step_67_shot_3.png`

---

**Issue ID:** RESPONSIVE-004

**Affected section:** Skills (Toolkit) & Projects Sections

**Device/viewport:** `320 × 568`, `600 × 960`, `768 × 1024`, `1280 × 720` (all horizontal deck viewports)

**Severity:** High

**Problem:** Sticky positioning (`position: sticky` with staggered inline `left` offsets) on horizontal flex cards caused adjacent cards to overlap by `66px–157px`, visibly slicing titles, tech pills (`"Express"` -> `"Expre"`), live dates (`"Dec 2026"` -> `"Dec"`), and bullet text mid-word.

**Expected result:** Cards in both Toolkit and Projects horizontal scroll-snap decks maintain clean `+18px` separation with zero card-on-card text overlap or clipping across all viewports.

**Root cause:** Combining `position: sticky` and negative left box-shadow on sibling flex items inside an `overflow-x: auto` container caused cards to stack over each other's content area.

**Fix implemented:** Removed `position: sticky`, negative left overlap shadow, and inline `left` offsets from `.ns-tk` and `.ns-proj` in `src/styles/portfolio.css`, `src/sections/AboutSection.tsx`, and `src/sections/ProjectsSection.tsx`, preserving clean `scroll-snap-type: x proximity` and `←`/`→` controls.

**Retest result:** Pass (`320`, `600`, `768`, `1280`: verified `card2.x - card1.right = +18.0px` on both Toolkit and Projects decks, `0px` overlap, zero clipped text).

**Screenshot evidence:** Before: `step_18_shot_2.png`, `step_58_shot_2.png` · After: `step_72_shot_2.png`, `step_89_shot_1.png`

---

**Issue ID:** RESPONSIVE-005

**Affected section:** Navigation, Hero, Toolkit, Experience, Projects, Contact, Floating Filter Bar

**Device/viewport:** `320 × 568` – `600 × 960` (specifically audited at `375 × 812`)

**Severity:** Medium

**Problem:** Multiple interactive controls on mobile fell below the recommended `44px` minimum touch target height: navbar buttons (`38px`), `SkillFilterBar` `Jump`/`Clear` buttons (`32px`), interactive `.ns-tag-btn` pills (`26.8px`), and `.ns-ulink` links (`22px`).

**Expected result:** All primary and secondary interactive mobile controls provide comfortable `>= 44px` touch targets on mobile screens (`<= 699px`).

**Root cause:** Compact desktop paddings and heights (`32px`, `38px`, `22px`) were inherited on touch viewports.

**Fix implemented:** Updated `@media (max-width: 699px)` rules in `src/styles/portfolio.css` so `.ns-hire`, `.ns-mb`, `.ns-menu a/button`, `.ns-filter-jump`, `.ns-filter-clear`, `.ns-ulink`, and `.ns-tag-btn` all enforce `min-height: 44px` with balanced touch padding.

**Retest result:** Pass (verified at `375×812`: `.ns-hire` `44px`, `.ns-mb` `44px`, `.ns-filter-jump` `44px`, `.ns-filter-clear` `44px`, `.ns-ulink` `44px` across all 9 instances, `.ns-tag-btn` `44px`, `.ns-social-btn` `44px`, `.ns-arrows button` `44px`, Hero CTAs `46px`).

**Screenshot evidence:** Verified via live bounding-box measurements at `375×812` across two retest passes.

---

**Issue ID:** RESPONSIVE-006

**Affected section:** Contact Section (`ContributionHeatmap`)

**Device/viewport:** `320 × 568`, `360 × 800`, `375 × 812`, `390 × 844`, `412 × 915`, `430 × 932`

**Severity:** Medium

**Problem:** Squeezing 35 columns into narrow mobile widths shrank `THANK YOU` matrix squares down to `3.5px` (`320px`) – `6.4px` (`430px`), and `.ns-cg-foot` truncated `"Those bright squares say thank you."` with an ellipsis while splitting `"8 public repos"` across 2 lines.

**Expected result:** Heatmap squares remain crisp and legible (`>= 7px`) inside a contained horizontally scrollable card tray with zero page overflow, and footer text renders completely without ellipsis truncation.

**Root cause:** `.ns-hm` lacked a minimum width / scroll wrapper, and `.ns-cg-tip` forced `white-space: nowrap; text-overflow: ellipsis;` on narrow screens (with an initial CSS cascade order bug caught on retest pass 1).

**Fix implemented:** Wrapped `.ns-hm` in `.ns-hm-scroll` (`overflow-x: auto; -webkit-overflow-scrolling: touch;`) in `src/components/ContributionHeatmap.tsx`, set `.ns-hm { min-width: 344px; }` with `2px` mobile gaps, and positioned `@media (max-width: 480px)` rules after base selectors to unwrap `.ns-cg-tip` cleanly.

**Retest result:** Pass (`320×568` & `375×812`: cells measure `7.88×7.89px`, `"Those bright squares say thank you."` displays completely with zero ellipsis, `0px` page horizontal overflow).

**Screenshot evidence:** Before: `step_13_shot_1.png` · After: `step_98_shot_1.png`

---

**Issue ID:** RESPONSIVE-007

**Affected section:** About Section

**Device/viewport:** `600 × 960`, `768 × 1024`, `820 × 1180` (Tablet Portrait)

**Severity:** Medium

**Problem:** Because `.ns-about` stayed single-column below `860px` with a left-aligned `320×400px` portrait, `600px`, `768px`, and `820px` tablet screens exhibited `234px–402px` of empty dead space to the right of the portrait.

**Expected result:** Tablets (`>= 720px`) display a balanced side-by-side 2-column About layout, and stacked narrower screens (`<= 719px`, including `600×960`) center the portrait cleanly.

**Root cause:** Breakpoint was set high (`859px`) with no `margin-inline: auto` on stacked `.ns-photo`.

**Fix implemented:** Fluidized `.ns-about` to `grid-template-columns: clamp(230px, 30vw, 320px) minmax(0, 1fr)` from `720px+` and added `.ns-photo { margin-inline: auto; }` inside `@media (max-width: 719px)`.

**Retest result:** Pass (`600×960`: portrait centered at `imgCenterOffset = 0px`; `768×1024` & `820×1180`: balanced 2-column side-by-side layout).

**Screenshot evidence:** Before: `step_58_shot_1.png` · After: `step_86_shot_1.png`, `step_72_shot_3.png`

---

**Issue ID:** RESPONSIVE-008

**Affected section:** Navigation, Hero, Large Displays & Safe Areas

**Device/viewport:** `1024 × 768`, `1120 × 800`, `1920 × 1080`, `2560 × 1440` + notched mobile safe areas

**Severity:** Medium

**Problem:**
1. Desktop navigation collapsed prematurely to a mobile menu at `1024×768` and `1120×800` despite `988px–1084px` available width.
2. At `2560×1440`, `min-height: 100svh` stretched the Hero to `1440px` tall, creating `~520px` of empty vertical space above and below the hero content.
3. Fixed overlays (`.ns-nav`, `.ns-menu`, `.ns-toast-stack`, `.ns-filter-bar`, `.ns-footer`) did not apply `env(safe-area-inset-*)`.

**Expected result:** Full single-row desktop navigation appears cleanly at `1024px+`, large displays cap hero vertical height cleanly (`<= 960px`) with expanded `1260px` container width, and safe-area insets protect fixed elements.

**Root cause:** Collapse media query was `1120px`, Hero lacked an upper height bound, and safe-area inset CSS functions were only set on `scroll-padding-top`.

**Fix implemented:** Lowered desktop nav collapse breakpoint to `1000px` with compact link spacing at `1001px–1180px`, capped `.ns-hero` with `min-height: min(100svh, 960px)`, expanded `.ns-wrap`/`.ns-nav` to `1260px` at `>= 1600px`, added compact landscape hero padding (`max-height: 500px`), and wired `env(safe-area-inset-*)` across all fixed overlays and footer.

**Retest result:** Pass (`1024×768` & `1120×800`: full 7-link desktop nav fits single-row with `wrapped=false, clipped=false`; `2560×1440`: Hero capped cleanly at `960px`, `marquee.y=912.6`).

**Screenshot evidence:** Before: `step_29_shot_2.png` · After: `step_72_shot_5.png`, `step_72_shot_6.png`
