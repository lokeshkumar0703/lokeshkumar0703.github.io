# Initial QA Audit Report

**Application:** Lokesh Kumar S — Personal Developer Portfolio (`e:\portfolio-new`)  
**Audit Target:** Production build (`dist/`) served at `http://127.0.0.1:4173/` + full source code review  
**Audit Date:** 2026-12-30  
**Auditor Role:** Independent Senior QA Engineer  

---

## Executive Summary

An independent end-to-end audit was conducted across functional interactions, UI/UX visual inspection, 7 responsive viewports (`320px`, `375px`, `425px`, `768px`, `1024px`, `1366px`, `1920px`), accessibility & keyboard navigation, performance/asset hygiene, and security/privacy.

While the production build compiled with zero TypeScript errors, zero console errors, zero npm vulnerabilities, and zero horizontal overflow across all 7 viewports, **10 concrete defects** were uncovered that impact usability, accessibility compliance, visual polish, privacy, and performance:

| Severity | Count | Issue IDs |
| --- | ---: | --- |
| **Critical** | 1 | `QA-001` |
| **High** | 3 | `QA-002`, `QA-003`, `QA-004` |
| **Medium** | 5 | `QA-005`, `QA-006`, `QA-007`, `QA-008`, `QA-009` |
| **Low** | 1 | `QA-010` |
| **Total** | **10** | `QA-001` – `QA-010` |

---

## Scope & Methodology

1. **Functional & Interactive Audit:** Tested navbar links, mobile drawer, `Ctrl K` command palette, hero buttons, `/resume.pdf` HTTP response, Toolkit skill filtering (`Jump to matches`, `Clear`, `Escape`), Experience & Project tech pills, horizontal deck arrows, Contact form validation (`empty`, `invalid email`, `valid submit`), `Copy email` toasts, live GitHub repo & contribution API integration, footer links, and giant wordmark scramble.
2. **Responsive Audit:** Inspected layout dimensions, navbar collapse, text wrapping, heatmap cell sizing, and fixed-element overlap at `320×568`, `375×812`, `425×812`, `768×1024`, `1024×768`, `1366×768`, and `1920×1080`.
3. **Accessibility Audit:** Inspected DOM landmark names, heading hierarchy (24 headings), keyboard Tab order (269 visible focusable nodes), ARIA roles, focus rings, image attributes, and color contrast.
4. **Static Security, Privacy & Performance Audit:** Scanned `src/` and `dist/` for exposed personal data/secrets/unsafe HTML, ran `npm audit`, inspected `dist/` bundle sizes (`319,994` bytes JS; `32,007` bytes CSS), and analyzed `<canvas>` frame-loop behavior.

---

## Priority Remediation Plan

1. **Critical (`QA-001`):** Relocate toast notification stack to top-right below the navbar so toasts never occlude the bottom floating `SkillFilterBar` or footer `Back to top` button.
2. **High (`QA-002`, `QA-003`, `QA-004`):** Fix ARIA grid hierarchy and roving `tabindex` on the 182-cell Contribution Heatmap (collapsing 182 Tab stops to 1), add a Skip-to-Main-Content link, remove hidden `opacity: 0` traps on scrolled sections, and raise `ScrollRevealText` baseline readability.
3. **Medium (`QA-005`–`QA-009`):** Convert `GiantWordmark` to a native `<button>`, close mobile drawer on outside click, resolve duplicate `<h2>` in Contact and wire `aria-labelledby` on all landmarks, hide `.ns-prog` diamond when desktop nav collapses and fix `320px` CTA wrapping, remove unused phone number from `portfolioData.ts`, add explicit `<img>` dimensions, pause `<canvas>` on hidden tabs, and switch `framer-motion` to `LazyMotion`.
4. **Low (`QA-010`):** Add `scrollend` sync in `useActiveSection` so active nav state always settles accurately after smooth anchor jumps.

Full issue definitions are tracked in [`issue-register.md`](./issue-register.md).
