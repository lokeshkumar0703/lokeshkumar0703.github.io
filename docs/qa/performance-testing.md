# Performance Testing & Optimization Report

**Target:** Production Build (`dist/`) & Live Preview (`http://127.0.0.1:4173/`)  
**Date:** 2026-12-30  

---

## Measured Bundle & Asset Metrics (Before vs. After QA Optimization)

| Artifact | Before QA Fix | After QA Fix | Delta / Impact |
| --- | ---: | ---: | --- |
| `dist/index.html` | `1,135` B (`0.58` kB gzip) | `1,135` B (`0.58` kB gzip) | Minimal shell |
| `dist/assets/index-*.js` | `319,994` B (`103.15` kB gzip) | **`279,460` B (`90.58` kB gzip)** | **`-40.5 kB` (`-12.7%` raw / `-12.2%` gzip)** via `LazyMotion` + `domAnimation` |
| `dist/assets/index-*.css` | `32,007` B (`7.10` kB gzip) | `33,017` B (`7.29` kB gzip) | `+1.0 kB` (skip link, structured grid rows, responsive rules) |
| `public/profile.jpg` | `29,223` B (`width`/`height` omitted) | `29,223` B (`width="460" height="460" decoding="async" loading="lazy"`) | Prevents layout shift (CLS hygiene) |
| `public/resume.pdf` | `5,742` B | `5,742` B | Ultra-lightweight 1-page PDF |
| `public/favicon.svg` | `465` B | `465` B | Crisp vector icon |

---

## Runtime & Animation Performance Checks

1. **Cold Load Measurement (Observed in Live Browser):**
   - `1440×900` cold load to `load` event: **`1132 ms`** across 10 initial HTTP `200` requests (including Google Fonts stylesheet + 5 `.woff2` font files + `/profile.jpg`).
   - *Measurement Transparency:* Real Lighthouse scores, FCP, and `PerformanceObserver` CLS could not be extracted inside the sandboxed browser worker (`page.evaluate` unavailable) and are **not fabricated**. All static CLS safeguards (explicit image `width`/`height`, `aspect-ratio: 4 / 5` container, `font-display: swap` via Google Fonts `&display=swap`, fixed navbar height) were audited and verified.
2. **Background `<canvas>` Optimization (`QA-009`):**
   - Added `document.visibilitychange` listener in `StarryAsciiCanvas.tsx` so the `requestAnimationFrame` loop pauses completely (`0%` CPU) whenever the browser tab is hidden.
   - Increased ASCII cell pitch from `10×16` to `12×18` (~37% fewer `fillText` iterations per frame at `1920×1080`) and capped `devicePixelRatio` at `1.5`.
   - Throttled render cadence to ~18 FPS (`55ms` frame interval), keeping animations smooth with minimal main-thread overhead.
3. **External API Caching (`useGitHubStats.ts`):**
   - Live GitHub REST & contributions calendar responses are fetched in parallel with `AbortController` cleanup and cached in `sessionStorage` for **15 minutes**, eliminating redundant network calls across reloads while preserving instant offline fallback.
4. **Dependency Hygiene (`npm audit`):**
   - Production dependencies (`react`, `react-dom`, `framer-motion`, `lucide-react`): **`0` vulnerabilities** (`npm audit --omit=dev`).
   - Note on dev-only tooling: `vitest@2.1.x` introduces transitive dev-only advisories that never ship in `dist/` (logged under remaining recommendations to upgrade to Vitest v3 when convenient).
