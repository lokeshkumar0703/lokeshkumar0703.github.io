# QA Issue Register (Final — Post-Retest)

All 10 issues discovered during the independent Phase 8 QA audit of `e:\portfolio-new`, updated with verified retest evidence.

---

### Issue ID: QA-001

**Title:** Toast notifications occlude floating SkillFilterBar controls and footer Back-to-top button

**Category:** UI / UX / Functional

**Severity:** Critical

**Location:** `src/styles/portfolio.css` (`.ns-toast-stack`, `.ns-filter-bar`), `src/components/ToastProvider.tsx`

**Problem:** Both `.ns-toast-stack` (`bottom: 18px; right: 16px; z-index: 65`) and `.ns-filter-bar` (`bottom: 18px; left: 50%; z-index: 55`) were anchored to the bottom edge. Triggering any toast while a skill filter was active or while near the footer blocked clicks on `Clear`, `Jump to matches`, and `Back to top`.

**Steps to reproduce:**
1. Open the site at `1440×900`, `768×1024`, or `375×812`.
2. Click `React.js` in the Toolkit to activate `SkillFilterBar`.
3. Scroll to Contact and click `Copy email`.
4. Attempt to click `Clear`, `Jump to matches`, or `Back to top`.

**Expected result:** Toast notifications appear cleanly without overlapping interactive controls in `SkillFilterBar` or the footer.

**Actual result:** Before fix, `.ns-toast` occluded `Clear` at `1440px`, occluded both `Jump to matches` and `Clear` at `768px`, buried the entire filter bar at `375px`, and occluded `Back to top`.

**Root cause:** Both fixed overlays shared `bottom: 18px` with overlapping horizontal coordinates.

**Recommended solution:** Reposition `.ns-toast-stack` to `top: 86px; right: 16px` (`top: 76px; right: 12px` on mobile) right below the floating navbar.

**Implementation status:** Fixed

**Verification:** Retested live at `1440×900`, `768×1024`, and `375×812`. `.ns-toast` rendered at top-right (`y=86px` desktop/tablet, `y=76px` mobile) while `SkillFilterBar` remained at bottom (`y=839px` / `963px` / `749px`) with zero overlap; `Clear` and footer `Back to top` clicked unobstructed.

---

### Issue ID: QA-002

**Title:** ContributionHeatmap ARIA grid violation and 182 sequential keyboard Tab stops

**Category:** Accessibility / Responsive

**Severity:** High

**Location:** `src/components/ContributionHeatmap.tsx`, `src/styles/portfolio.css`

**Problem:** `<div className="ns-hm" role="grid">` rendered 182 `<button>` elements directly inside `role="grid"` without `role="row"` / `role="gridcell"` hierarchy, and placed all 182 cells in sequential Tab order.

**Steps to reproduce:**
1. Inspect `[role="grid"]` in `ContributionHeatmap.tsx` or run `axe-core`.
2. Press `Tab` across the Contact section toward the Footer.

**Expected result:** Valid ARIA grid hierarchy (`role="grid"` -> 7 `role="row"` -> 182 `role="gridcell"`) passing `axe-core` with zero violations, and a single Tab stop using roving `tabindex` + arrow keys.

**Actual result:** Before fix, invalid flat children inside `role="grid"` and 182 sequential Tab stops.

**Root cause:** Flat `<button>` list inside `role="grid"` without `role="row"` containers or roving `tabindex`.

**Recommended solution:** Render 7 `role="row"` containers with 26 `role="gridcell"` buttons each, roving `tabindex` (`0` on active cell, `-1` on remaining 181), and `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End` navigation.

**Implementation status:** Fixed

**Verification:** Verified both in automated tests (`axe-core` 0 violations; `portfolio.test.tsx` confirms 7 rows, 182 gridcells, 1 tabbable cell, ArrowRight navigation) and live browser (`1` button `tabindex="0"`, `181` buttons `tabindex="-1"`, `ArrowLeft`/`ArrowRight` moves focus cleanly).

---

### Issue ID: QA-003

**Title:** Missing Skip-to-Main-Content link for keyboard users

**Category:** Accessibility

**Severity:** High

**Location:** `src/layouts/PortfolioLayout.tsx`, `src/styles/portfolio.css`

**Problem:** Keyboard users had to press `Tab` 10 times through the sticky header before reaching `<main>`, violating WCAG 2.4.1 (Bypass Blocks).

**Steps to reproduce:**
1. Load `http://127.0.0.1:4173/`.
2. Press `Tab` once.

**Expected result:** First `Tab` focuses a visible high-contrast `Skip to main content` link targeting `#main-content`.

**Actual result:** Before fix, first `Tab` landed on the navbar logo; `<main>` was reached on Tab 11.

**Root cause:** No skip link or `#main-content` target existed in `PortfolioLayout.tsx`.

**Recommended solution:** Add `<a href="#main-content" className="ns-skip">Skip to main content</a>` before `<Navbar />` and `id="main-content" tabIndex={-1}` on `<main>`.

**Implementation status:** Fixed

**Verification:** Verified in Vitest (`portfolio.test.tsx`) and live browser: first `Tab` focuses `<a href="#main-content">Skip to main content</a>` visibly at top-left (`x=16, y=13.5, 189.2×43.2px`), with `#main-content` present.

---

### Issue ID: QA-004

**Title:** Scroll-triggered `opacity: 0` leaves skipped sections blank and dims About bio contrast

**Category:** UI / UX / Accessibility

**Severity:** High

**Location:** `src/sections/AboutSection.tsx`, `src/sections/ExperienceSection.tsx`, `src/sections/CertificationsSection.tsx`, `src/sections/AchievementsSection.tsx`, `src/components/ScrollRevealText.tsx`

**Problem:** Cards using Framer Motion `initial={{ opacity: 0 }}` + `whileInView` could remain invisible when users jumped past sections via anchor links. Additionally, unlit words in `ScrollRevealText` started at `opacity: 0.28` (~2.2:1 contrast).

**Steps to reproduce:**
1. Jump from Hero directly to `#contact` via `Get in touch`.
2. Scroll upward into Achievements/Certifications or inspect partially scrolled About bio text.

**Expected result:** All section cards remain visible regardless of jump order; About bio maintains comfortable contrast at all scroll positions and immediately displays at `opacity: 1` under `prefers-reduced-motion`.

**Actual result:** Before fix, skipped cards could stay unrevealed and unlit About bio words appeared very dim.

**Root cause:** `initial={{ opacity: 0 }}` gated visibility on viewport intersection; `ScrollRevealText` used a `0.28` opacity floor without reduced-motion bypass.

**Recommended solution:** Use non-hiding subtle entrance (`initial={{ opacity: 0.96, y: 10 }}`, `amount: 'some'`) and raise `ScrollRevealText` baseline opacity to `0.62` (with `1.0` under `prefers-reduced-motion`).

**Implementation status:** Fixed

**Verification:** Retested live: jumping from Hero via `Get in touch` and scrolling back up confirmed `Experience` (1 card), `Certifications` (2 cards), and `Achievements` (2 cards) were all immediately visible; About bio remained crisp and readable.

---

### Issue ID: QA-005

**Title:** Giant wordmark fails on Enter key and mobile menu drawer ignores outside clicks

**Category:** Functional / Accessibility

**Severity:** Medium

**Location:** `src/components/GiantWordmark.tsx`, `src/components/Navbar.tsx`, `src/styles/portfolio.css`

**Problem:**
1. `GiantWordmark` used `<div role="button">` with a fast 540ms animation and did not reliably show keyboard scramble on `Enter`.
2. Clicking outside the open mobile navigation drawer at `<= 1120px` left the drawer open.

**Steps to reproduce:**
1. Focus footer `LOKESH` wordmark and press `Enter`.
2. At `375×812`, open `Menu` and click outside the drawer.

**Expected result:** Native `<button>` scrambles once cleanly on `Enter`, `Space`, and click; clicking outside mobile drawer closes it (`aria-expanded="false"`).

**Actual result:** Before fix, `Enter` failed to show scramble and outside clicks ignored the open mobile drawer. Intermediate fix adding a redundant `onKeyDown` caused double-firing (`data-scramble-count="2"`), which was caught on retest and resolved by relying solely on native `<button onClick>`.

**Root cause:** Non-native `<div role="button">` + overly fast 540ms sweep; missing `pointerdown` outside-click listener in `Navbar.tsx`.

**Recommended solution:** Use native `<button type="button" onClick={triggerScramble}>` with ~1.1s cipher sweep (`0.2` step / `38ms`) and add a document `pointerdown` outside-click listener in `Navbar.tsx`.

**Implementation status:** Fixed

**Verification:** Retested live & in Vitest:
- Mobile drawer outside click at `375×812` closed cleanly (`aria-expanded="false"`).
- `wmBtn.press('Enter')` incremented `data-scramble-count` from `"0"` -> `"1"`, applied `scrambling`, scrambled (`"LOK/]="` -> `"LOKES0"`), and resolved back to `"LOKESH"` with `0` console errors.

---

### Issue ID: QA-006

**Title:** Duplicate `<h2>` headings in Contact section and 4 unnamed `<section>` landmarks

**Category:** Accessibility

**Severity:** Medium

**Location:** `src/components/SectionHeader.tsx`, `src/sections/AboutSection.tsx`, `src/sections/ExperienceSection.tsx`, `src/sections/ProjectsSection.tsx`, `src/sections/CertificationsSection.tsx`, `src/sections/AchievementsSection.tsx`, `src/sections/ContactSection.tsx`

**Problem:** `<section id="contact">` rendered two sibling `<h2>` elements (`CONTACT` and `Let’s build something dependable.`), and 4 `<section>` regions lacked `aria-labelledby` wiring.

**Steps to reproduce:**
1. Inspect DOM heading outline and `<section>` accessibility attributes.

**Expected result:** Single `<h2>` per section linked via `aria-labelledby="<id>-heading"`, and `<p className="ns-hd">` for the Contact decorative headline.

**Actual result:** Before fix, Contact had 2 sibling `<h2>` elements and 4 regions were unnamed in accessibility snapshots.

**Root cause:** `SectionHeader` did not accept `headingId`; Contact display line used `<h2>`.

**Recommended solution:** Add `headingId` to `SectionHeader`, wire `aria-labelledby` on all numbered sections, and render the Contact display lead as `<p className="ns-hd">`.

**Implementation status:** Fixed

**Verification:** Verified in `accessibility.test.tsx` (`axe-core` 0 violations; Contact has exactly 1 `<h2>`; all regions named) and live browser DOM inspection (`#contact` has 1 `<h2>` and all 6 heading IDs exist and match `aria-labelledby`).

---

### Issue ID: QA-007

**Title:** Misplaced navbar diamond on collapsed widths (`<= 1120px`) and 2-line button wrap at `320px`

**Category:** Responsive / UI

**Severity:** Medium

**Location:** `src/styles/portfolio.css` (`.ns-prog`, `.ns-cta`)

**Problem:** On collapsed widths (`<= 1120px`), the white `.ns-prog` diamond remained visible underneath `LK` / `Hire me` / `Menu`. At `320px`, `Download Resume` wrapped onto 2 lines inside the 2-column `.ns-cta` grid.

**Steps to reproduce:**
1. Resize to `1024px`, `768px`, and `320px`.
2. Inspect navbar bottom edge and Hero CTA buttons.

**Expected result:** `.ns-prog` hidden whenever center nav links are collapsed (`<= 1120px`); Hero CTA buttons stack cleanly in 1 single-line column at `320px`.

**Actual result:** Before fix, diamond floated beneath `LK`/`Menu` and `Download Resume` wrapped onto 2 lines at `320px`.

**Root cause:** `.ns-prog` omitted from `@media (max-width: 1120px)`; `.ns-cta` remained 2 columns down to `320px`.

**Recommended solution:** Add `.ns-prog { display: none; }` inside `@media (max-width: 1120px)` and stack `.ns-cta` to 1 column at `@media (max-width: 390px)` with `white-space: nowrap`.

**Implementation status:** Fixed

**Verification:** Retested live: `.ns-prog` `isVisible() === false` at `320px`, `375px`, `768px`, and `1024px` (and visible at `1440px`); at `320×568`, all 3 Hero CTA buttons rendered full-width (`304.8×46px`) on single lines with `0px` overflow.

---

### Issue ID: QA-008

**Title:** Unused personal phone number compiled into frontend source code

**Category:** Security / Privacy

**Severity:** Medium

**Location:** `src/data/portfolioData.ts` (`PROFILE.phone`)

**Problem:** Personal phone number (`+91 93605 16987`) remained in `PROFILE` in `src/data/portfolioData.ts` despite not being displayed on the UI.

**Steps to reproduce:**
1. Search `src/` for `93605 16987`.

**Expected result:** Zero unused personal phone numbers in application source or production `dist/` bundles.

**Actual result:** Before fix, `PROFILE.phone` existed in `src/data/portfolioData.ts`.

**Root cause:** Leftover unused field from initial résumé mapping.

**Recommended solution:** Delete `phone` from `PROFILE` in `src/data/portfolioData.ts`.

**Implementation status:** Fixed

**Verification:** Verified by post-fix static regex scan (`0` matches across `dist/` and all app source files) and automated test assertion in `portfolio.test.tsx`.

---

### Issue ID: QA-009

**Title:** Performance & visual polish: missing image dimensions, background canvas CPU on hidden tabs, and full `framer-motion` bundle

**Category:** Performance / UI

**Severity:** Medium

**Location:** `src/sections/AboutSection.tsx`, `src/components/StarryAsciiCanvas.tsx`, `src/App.tsx`, `src/sections/*.tsx`

**Problem:**
1. `<img src="/profile.jpg">` lacked explicit `width` and `height` HTML attributes.
2. `StarryAsciiCanvas` ran `requestAnimationFrame` on hidden tabs, drew a dense `10×16` grid (~13k `fillText` calls/frame at 1080p), and drifted floating pills over left/center foreground copy.
3. Full `motion` imports produced a `320 kB` (`103.15 kB` gzip) JS bundle.

**Steps to reproduce:**
1. Inspect `<img>` attributes, `StarryAsciiCanvas.tsx`, and `dist/assets/index-*.js` size.

**Expected result:** Explicit image dimensions, visibility-aware canvas pausing with lower draw cost and right-margin pills, and a leaner `LazyMotion` bundle.

**Actual result:** Before fix, missing `width`/`height`, uninterrupted hidden-tab canvas loop, and `319.99 kB` JS bundle.

**Root cause:** Full `motion` bundle usage and missing `visibilitychange` / intrinsic dimension attributes.

**Recommended solution:** Add `width={460} height={460} decoding="async"`, pause canvas via `visibilitychange` with `12×18` cell pitch & subtle right-margin pills, and migrate to `<LazyMotion features={domAnimation} strict>` + `m`.

**Implementation status:** Fixed

**Verification:** Verified in `accessibility.test.tsx`, live browser (`width="460" height="460"`), and production build output: JS bundle shrank from `319.99 kB` (`103.15 kB` gzip) to `279.46 kB` (`90.58 kB` gzip) — a **40.5 kB (-12.7%) reduction**.

---

### Issue ID: QA-010

**Title:** Active navbar highlight can lag behind smooth anchor jumps before scroll settles

**Category:** Functional / UX

**Severity:** Low

**Location:** `src/hooks/useActiveSection.ts`

**Problem:** Long programmatic anchor jumps (e.g., Hero `Get in touch` -> `#contact`) could occasionally leave the previous nav link active if the final scroll event fired slightly before rest.

**Steps to reproduce:**
1. Load at `#top` and click `Get in touch`.
2. Inspect active nav link once scrolling settles.

**Expected result:** `CONTACT` reliably receives `class="on"` and `aria-current="page"` once scrolling settles.

**Actual result:** Before fix, observed occasional lag leaving `HOME` highlighted on fast jumps.

**Root cause:** No `scrollend` or `hashchange` synchronization listener in `useActiveSection.ts`.

**Recommended solution:** Add `scrollend` and `hashchange` listeners (with short settle timeouts) in `useActiveSection.ts`.

**Implementation status:** Fixed

**Verification:** Retested live: clicking `Get in touch` from Hero landed cleanly at `#contact` with `CONTACT` highlighted active (`class="on"`, `aria-current="page"`).
