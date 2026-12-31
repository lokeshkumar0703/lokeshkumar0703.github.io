# Regression Testing Report

**Scope:** Post-fix full automated suite + live multi-viewport browser retest of all 10 resolved QA issues (`QA-001` – `QA-010`) and existing portfolio functionality.  
**Date:** 2026-12-30  

---

## Automated Regression Suite Results

| Command | Result | Details |
| --- | --- | --- |
| `npm test` (`vitest run`) | **PASS (13 / 13)** | `src/__tests__/accessibility.test.tsx` (3/3, including `axe-core` = 0 violations) + `src/__tests__/portfolio.test.tsx` (10/10) |
| `npm run typecheck` (`tsc -b`) | **PASS** | `0` TypeScript errors under `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true` |
| `npm run build` (`tsc -b && vite build`) | **PASS** | Built cleanly in `9.78s`; `dist/assets/index-DzovsSUQ.js` (`279.46 kB` / `90.58 kB` gzip) |
| `npm audit --omit=dev` | **PASS** | `0` production dependency vulnerabilities |
| Static Privacy Scan (`src/` & `dist/`) | **PASS** | `0` exposed phone numbers or secrets in app code or `dist/` |

---

## Live Browser Regression & Fix Verification Matrix

| Issue ID | Fix Summary | Retest Pass 1 | Retest Pass 2 | Final Verdict |
| --- | --- | --- | --- | --- |
| `QA-001` | Toast stack repositioned to `top: 86px` (`76px` mobile) | PASS (`1440`, `768`, `375`) | — | **PASS** |
| `QA-002` | 7 `role="row"` + 182 `role="gridcell"` + roving `tabindex` + arrow keys | PASS | — | **PASS** |
| `QA-003` | `Skip to main content` link (`#main-content`) as Tab 1 | PASS | — | **PASS** |
| `QA-004` | Non-hiding `LazyMotion` reveal + `ScrollRevealText` `0.62` floor + reduced-motion bypass | PASS | — | **PASS** |
| `QA-005` | Mobile drawer outside click + native `<button>` `GiantWordmark` (removed redundant `onKeyDown` double-fire + 1.1s sweep) | Partial FAIL (Enter double-fire caught!) | **PASS** (`count: 0 -> 1`, `"LOK/]="` -> `"LOKES0"` -> `"LOKESH"`) | **PASS** |
| `QA-006` | Single `<h2>` per section + `aria-labelledby` on all landmarks | PASS | — | **PASS** |
| `QA-007` | Hide `.ns-prog` at `<= 1120px` + 1-col single-line CTAs at `<= 390px` | PASS (`320`, `375`, `768`, `1024`, `1440`) | — | **PASS** |
| `QA-008` | Removed unused personal phone from `PROFILE` | PASS | — | **PASS** |
| `QA-009` | Explicit `<img>` `460×460`, hidden-tab canvas pause, `LazyMotion` (`-40.5 kB`) | PASS | — | **PASS** |
| `QA-010` | Added `scrollend` + `hashchange` sync in `useActiveSection` | PASS (`Get in touch` -> `CONTACT` active) | — | **PASS** |

---

## Core Feature Regression Checks (Unchanged Features)
- Console errors across entire regression sweep: **`0`**
- Failed network requests (`status >= 400`): **`0`**
- Horizontal overflow across `320px`, `375px`, `768px`, `1024px`, `1440px`: **`0px`**
- Live GitHub API (`api.github.com` + contributions calendar): **HTTP 200 OK**, tooltips and repo chips rendering cleanly
- Resume download (`/resume.pdf`): **HTTP 200 OK** (`application/pdf`, `5742` bytes)
