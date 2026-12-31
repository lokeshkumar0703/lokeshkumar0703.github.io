# Functional Testing Report

**Target:** `http://127.0.0.1:4173/` (Production Build `dist/`) + Vitest/RTL Suite  
**Date:** 2026-12-30  

---

## Functional Test Matrix

| # | Area / Feature | Test Scenario | Initial Status | Final Status | Verification Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | **Primary Navigation** | Click `ABOUT`, `EXPERIENCE`, `PROJECTS`, `CERTIFICATIONS`, `ACHIEVEMENTS`, `CONTACT` | PASS (minor lag on jump) | **PASS** | Smooth-scrolls to target, updates URL hash, sets `class="on"` and `aria-current="page"`, slides desktop diamond |
| 2 | **Mobile Navigation Drawer** | Open `Menu` at `<= 1120px`, navigate, close with `Escape` and outside click | FAIL (`QA-005`) | **PASS** | Opens cleanly with 7 nav links + `Quick Jump`; closes on `Escape`, link click, AND outside `pointerdown` |
| 3 | **Quick Navigation (`Ctrl K`)** | Open via button/`Ctrl+K`, type `"Proj"`, press `Escape` | PASS | **PASS** | Filters list live to `Projects #projects`; closes cleanly on `Escape` and backdrop click |
| 4 | **Hero CTAs** | Click `View projects`, `Get in touch`, `Download Resume`, `GitHub`, `LinkedIn` | PASS (`QA-010` settle lag) | **PASS** | `Get in touch` settles on `CONTACT` active; `/resume.pdf` returns HTTP `200` (`application/pdf`, `5742` bytes) |
| 5 | **Toolkit Skill Cross-Highlighting** | Click `React.js`, `Jump to matches`, `Clear`, `Redux`, `Escape` | FAIL (`QA-001` overlap) | **PASS** | Highlights matching Experience/Project cards (`.is-matched`), dims non-matches (`.is-dimmed`), floating bar unobstructed by toasts, clears cleanly |
| 6 | **Sticky Deck Arrow Controls** | Click `←` / `→` on Toolkit & Projects decks | PASS | **PASS** | Scrolls cards smoothly; updates disabled states cleanly |
| 7 | **Project External Links & Live GitHub** | Verify `TheBeeBasket` & `Lensman` GitHub URLs + live API chips | PASS | **PASS** | `https://github.com/lokeshkumar0703/thebeebasket` (`Dec 2026`) & `Lensman` (`★ 1`, `Nov 2025`), all `target="_blank" rel="noopener noreferrer"` |
| 8 | **Contact Form & Web3Forms Integration** | Submit empty, invalid email, valid input (fallback without key) | FAIL (`QA-001` toast overlap) | **PASS** | Inline + top-right toast error for empty & invalid email; valid submit triggers pre-filled `mailto:` fallback when `VITE_WEB3FORMS_KEY` is unset |
| 9 | **Copy Email & Toasts** | Click `Copy email` in Contact & Thank You blocks | FAIL (`QA-001` overlap) | **PASS** | Switches label to `Copied` in `#ff5a2e`, displays top-right dark-glass toast with zero overlap |
| 10 | **Contributions Heatmap** | Live GitHub calendar load + hover/click/keyboard tooltips | FAIL (`QA-002` ARIA/Tab bloat) | **PASS** | Live `8 IN 26 WEEKS` & `8 public repos` loaded (HTTP 200); hovering/navigating cells updates date/count tooltip |
| 11 | **Footer Giant Wordmark** | Click, `Space`, and `Enter` activation on `LOKESH` | FAIL (`QA-005` Enter) | **PASS** | Increments `data-scramble-count` (`0` -> `1`), scrambles smoothly over ~1.1s (`LOK/]=` -> `LOKES0` -> `LOKESH`) |
| 12 | **Footer Socials & Back to Top** | Click GitHub, LinkedIn, Email, `Back to top` | FAIL (`QA-001` Back to top occluded) | **PASS** | Unobstructed clicks; live IST clock renders for `Madurai, Tamil Nadu, India`; `0` console errors |

---

## Automated Functional Tests Executed (`vitest run`)
- `src/__tests__/portfolio.test.tsx`: **10 / 10 PASSED**
- Verified: skill alias matcher, factual résumé/MCA 2026 copy, absence of removed `Wildlife Detection` & unused phone number, skip link, `rel="noopener noreferrer"` on all external links, Toolkit cross-highlighting, mobile drawer outside-click & `Escape`, `Ctrl K` filtering, ContributionHeatmap ARIA rows & roving `tabindex` arrow navigation, Contact form validation, and `GiantWordmark` `Enter`-key scramble.
