# Release & Deployment Guide — `riemann-game`

*The Prime Frequency* compiles to a **100% static single-page application** (`dist/`). Python `mpmath` runs strictly offline at fixture-generation time (`src/data/generated/*.json` committed to git), and user track progress persists in `localStorage`. No backend server, database, or runtime secrets are required.

---

## 1. Universal Build Requirements (Both Targets)

1. **Configurable Base Path (`vite.config.ts`):**
   * GitHub Pages project sites serve from a subpath (`/riemann-game/`), while custom domains and GCP root origins serve from `/`.
   * Before release (Checkpoint 7), parameterize `vite.config.ts` with:
     ```ts
     base: process.env.VITE_BASE_PATH ?? '/',
     ```
   * Never hardcode root-relative `/assets/...` paths in code; let Vite resolve asset URLs so KaTeX `.woff2` fonts and lazy-loaded Three.js chunks never `404` under a subpath.
2. **Hash Routing Advantage (ADR-05):**
   * Because `src/app/router.ts` uses URL hash routes (`#/atlas`, `#/act/4`), deep links and browser refreshes work natively on both GitHub Pages and GCS static buckets **without** server-side SPA fallback rewrites or `404.html` redirect hacks.
3. **CI Quality Gate (Run Before Every Deploy):**
   ```bash
   npm ci
   npm run typecheck
   npm run test
   npm run lint:katex
   npm run build
   ```
   *(Python `mpmath` is **not** needed in deploy CI because generated JSON fixtures are committed in `src/data/generated/`.)*

---

## 2. Target A — GitHub Pages (Fastest, Zero-Ops)

Best for public educational hosting, open-source demos, and zero-cost maintenance.

* **Deployment Mechanism:** GitHub Actions using official Pages actions (`actions/configure-pages` $\to$ `actions/upload-pages-artifact` $\to$ `actions/deploy-pages`) triggered on push to `main`.
* **Build Command:**
  * Project URL (`https://<user>.github.io/riemann-game/`): `VITE_BASE_PATH=/riemann-game/ npm run build`
  * Custom domain (with `public/CNAME`): `VITE_BASE_PATH=/ npm run build`
* **Included Automatically:** Global CDN, TLS certificate, Brotli/Gzip compression.
* **Limitations:**
  * No custom HTTP response headers (cannot set custom `Content-Security-Policy` or granular `Cache-Control`).
  * Free tier requires a public repository (private Pages require GitHub Pro/Enterprise).

---

## 3. Target B — GCP Native

Choose the GCP tier that matches your security, header, and ops requirements:

| Option | Best For | Pros | Trade-offs |
| :--- | :--- | :--- | :--- |
| **B1. Firebase Hosting** *(GCP-backed)* | Fast production web app on GCP | Global CDN, PR preview channels, atomic rollbacks, custom `Cache-Control` & CSP in `firebase.json`, zero infra | Uses Firebase CLI/project layer on top of GCP |
| **B2. Cloud Storage + External ALB + Cloud CDN** | Pure GCP IaC / Terraform & Cloud Armor WAF | Native IAM, Cloud Armor, Google-managed SSL, explicit object caching, pennies/month at low traffic | Load balancer has a fixed monthly base cost (~$18+/mo) |
| **B3. Cloud Run (Static Nginx Container)** | Private access via IAP, VPC controls, or future API | Multi-stage `node:22-alpine` $\to$ `nginx:alpine` on port `8080`, scales to zero, native IAP auth | Slightly higher cold-start latency than pure CDN |

### GCP Caching & Compression Rules
* **Content-hashed assets (`dist/assets/*` — JS, CSS, KaTeX fonts):**
  ```text
  Cache-Control: public, max-age=31536000, immutable
  ```
* **Entry HTML (`dist/index.html`):**
  ```text
  Cache-Control: no-cache, must-revalidate
  ```
  Prevents browsers from holding a stale `index.html` pointing at removed chunk hashes after a release.
* **Compression:** Enable Brotli/Gzip on Cloud CDN or Nginx for `.js`, `.css`, `.json`, `.svg`, and `.woff2`.

### Security Headers (GCP / Firebase / Nginx)
* **Content-Security-Policy (CSP):**
  * `script-src 'self'` (no `unsafe-eval` needed for Three.js, GSAP, or KaTeX).
  * `style-src 'self' 'unsafe-inline'` (**required** because KaTeX emits inline `style="..."` positioning attributes).
  * `font-src 'self' data:` (serves bundled KaTeX fonts cleanly).
  * `img-src 'self' data: blob:` (supports Canvas/WebGL snapshots if needed).
* **Cross-Origin Isolation:** `COOP`/`COEP` headers are **not** required (no `SharedArrayBuffer` or threaded WASM).

---

## 4. Pre-Release Verification Checklist (Checkpoint 7)

- [ ] `VITE_BASE_PATH=/riemann-game/ npm run build` succeeds and `vite preview` renders KaTeX fonts, 2D Canvas, and lazy Three.js Act I with `0` network `404`s and `0` console errors.
- [ ] Initial entry bundle stays within the `< 90 kB` gzipped target (Three.js isolated in its own async chunk via `manualChunks` + `React.lazy`).
- [ ] Deep-link hash routes (`#/atlas`, `#/act/4`, `#/act/8`) reload cleanly without 404s.
- [ ] `dist/index.html` has `no-cache` and `dist/assets/*` has `immutable` caching when deploying to GCP.
