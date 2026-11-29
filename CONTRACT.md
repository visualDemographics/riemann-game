# Antigravity Execution Contract: `riemann-game` (*The Prime Frequency*)

## 1. Project Identity & Mission
* **Repository / Package Name:** `riemann-game`
* **Application Display Title:** *The Prime Frequency: An Interactive Mystery of the Complex Plane*
* **Mission:** Build a Brilliant.org-style interactive web application guiding STEM undergraduates (Calculus I–II, basic linear algebra) from foundational complex geometry all the way to modern graduate perspectives on the Riemann Hypothesis—combining playable mathematical widgets, rigorous theory, and collapsible graduate proof chambers.
* **Out of Scope:** Formal verification / Lean 4 syntax (zero Lean dependency).
* **Core Tech Stack:** React 19, TypeScript (strict), Vite, Tailwind CSS, HTML5 2D Canvas, Three.js (WebGL), GSAP, KaTeX, Lucide React, Vitest, Playwright, and Python 3 (`mpmath`) for offline numerical ground-truth generation.

---

## 2. Global Invariants & Non-Negotiables

Every sub-agent operating in `riemann-game` must enforce these invariants across all checkpoints:

1. **Zero Fake Math (Verified Ground Truth):**
   * Never substitute cartoon approximations or hardcoded hand-drawn paths where exact mathematics is computable.
   * All static reference tables (first 200 non-trivial zeros $\gamma_k$, primes and von Mangoldt weights up to $10{,}000$, and 100 cross-plane verification fixtures) must be generated deterministically by `scripts/generate_math_data.py` using Python `mpmath` (`mp.dps = 30`) and committed to `src/data/generated/`.
   * Runtime TypeScript evaluators in `src/math/` must pass automated Vitest parity tests against `mpmath` fixtures:
     * $\zeta(s)$ via Borwein-accelerated $\eta(s)$ + functional equation: relative error $< 10^{-8}$ on the critical strip.
     * $\Gamma(s)$ via complex Lanczos + reflection formula: relative error $< 10^{-11}$.
     * Elliptic curve point counts $\#E(\mathbb{F}_{q^n})$: exact integer equality, passing Hasse bound $\vert{}a_q\vert{} \le 2\sqrt{q}$ and Weil root norm $\vert{}\alpha_i\vert{} = \sqrt{q}$.
2. **Two-Layer Pedagogical Architecture:**
   * **3-Zone Workspace Layout:** Left pane (Narrative Hook + Theory + KaTeX derivations), Center pane (Interactive 2D Canvas / Three.js Widget), Bottom/Right drawer (Interactive Checkpoint + collapsible **"Unbox Grad Proof"** chamber).
   * **Three Selectable Tracks:**
     * *Track 1 — Intuitive Core:* Prologue + Acts I–V.
     * *Track 2 — Classical Rigor:* Track 1 + Unbox Chambers I-G through IV-G + Act VI.
     * *Track 3 — Modern Frontier:* Track 2 + Acts VII–IX.
   * **Skippable Prologue (Flight Check):** Module 0 opens with a 4-question visual diagnostic; passing all 4 unlocks Act I immediately, while any missed question routes directly to its targeted 7-minute mini-level.
3. **Rendering, Performance & Notation Discipline:**
   * All Canvas and Three.js widgets must handle `devicePixelRatio` (clamped to $\le 2$), responsive `ResizeObserver` layouts, $\ge 60\text{ fps}$ interactive scrubbing, and full resource cleanup (`cancelAnimationFrame`, GSAP `.revert()`/`.kill()`, Three.js `geometry`/`material`/`renderer.dispose()`) on unmount.
   * All math strings must compile cleanly under `katex.renderToString(..., { throwOnError: true, strict: "error" })` with uniform symbol conventions: $s = \sigma + it$, $\rho = \sigma_0 + i\gamma$, Chebyshev $\psi(x)$, von Mangoldt $\Lambda(n)$, completed zeta $\xi(s)$.
   * Heavy Three.js acts must be dynamically imported (`React.lazy`) to keep initial bundle load fast.
4. **Hard-Stop Approval Protocol:**
   * Execution **must halt** at the end of every Checkpoint (0 through 7).
   * Never start Checkpoint $N+1$ before receiving explicit user approval (`APPROVED` or scoped revision instructions).
   * Preserve existing `.git` history and scaffold directly inside the `riemann-game` root (never create a nested `riemann-game/riemann-game/` directory).

---

## 3. Repository Directory Structure

```text
riemann-game/
├── CONTRACT.md                     # This master execution contract
├── docs/
│   ├── ARCHITECTURE.md             # Technical stack rationale & ADRs (precision, rendering, routing)
│   └── DEPLOYMENT.md               # Release guide for GitHub Pages & GCP Native (GCS/CDN, Firebase, Cloud Run)
├── .agent/
│   └── skills/                     # 5 reusable workspace skills
│       ├── numerical-truth-pipeline/SKILL.md
│       ├── canvas-threejs-widget/SKILL.md
│       ├── brilliant-pedagogy-schema/SKILL.md
│       ├── katex-notation-linter/SKILL.md
│       └── checkpoint-dossier/SKILL.md
├── scripts/
│   ├── requirements.txt            # Pinned Python deps (mpmath)
│   ├── generate_math_data.py       # Offline ground-truth generator (CP 1)
│   └── lint_katex.ts               # Automated KaTeX strict linter
├── src/
│   ├── app/                        # Shell, router, track state, Atlas skill tree
│   ├── components/                 # Shared UI, KaTeX renderer, quiz drawer, Unbox modal
│   ├── content/                    # Typed curriculum acts (0–IX + I-G to IV-G)
│   ├── data/
│   │   └── generated/              # Deterministic mpmath JSON fixtures
│   ├── math/                       # Complex, Gamma, Zeta, Explicit Formula, Spectral, Finite Fields, Hyperbolic, p-Adics
│   └── widgets/                    # Playable 2D Canvas & Three.js interactive sandboxes
└── tests/
    ├── math/                       # Vitest numerical parity & performance benchmarks
    └── e2e/                        # Playwright visual, console-error & track-flow checks
```

---

## 4. Sub-Agent Topology & Write Boundaries

| Sub-Agent | Responsibility | Owned Paths | Hard Boundary |
| :--- | :--- | :--- | :--- |
| **`orchestrator-architect`** | Scaffolding, routing, state persistence, track gating, dependency management | Root configs, `src/app/`, `src/components/` | Enforces contract invariants; never implements ad-hoc math heuristics. |
| **`math-core-engineer`** | Python `mpmath` pipeline, TypeScript numerical engines, performance benchmarks | `scripts/generate_math_data.py`, `src/math/`, `src/data/generated/` | Every exported math function must have a passing Vitest fixture test before widgets consume it. |
| **`viz-webgl-engineer`** | Playable 2D Canvas and Three.js widgets, GSAP choreography, DPR & GPU lifecycle | `src/widgets/` | Consumes pure functions from `src/math/`; zero inline physics/math approximations. |
| **`curriculum-author`** | Narrative hooks, undergrad theory, KaTeX derivations, checkpoints, Unbox grad proofs | `src/content/` | Adheres strictly to the 5-part pedagogy schema and symbol table. |
| **`qa-auditor`** | Unit tests, KaTeX strict linting, Playwright screenshots, memory/WebGL leak audits | `tests/`, `scripts/lint_katex.ts` | Blocks checkpoint sign-off on any test failure, KaTeX error, console error, or layout clip (`1280×800`, `1440×900`, `1920×1080`). |

---

## 5. Workspace Skills (`.agent/skills/`)

Create and maintain these five workspace skills in `.agent/skills/` during Checkpoint 0:

1. **`numerical-truth-pipeline/SKILL.md`**: Run `scripts/generate_math_data.py` (`mp.dps = 30`), emit metadata-stamped JSON to `src/data/generated/`, and execute `vitest run tests/math/` verifying TypeScript parity against `mpmath`.
2. **`canvas-threejs-widget/SKILL.md`**: Standardize world $\leftrightarrow$ screen coordinate transforms, `ResizeObserver`, `devicePixelRatio` clamping ($\le 2$), 60fps render-on-demand or cleanly cancelled `requestAnimationFrame` loops, GSAP `gsap.context()` cleanup, and full Three.js resource disposal on unmount.
3. **`brilliant-pedagogy-schema/SKILL.md`**: Enforce the 5-part lesson TypeScript schema: (1) concise Narrative Hook, (2) Interactive Exploration Prompt bound to widget state, (3) Rigorous Theory Block with KaTeX derivations, (4) Interactive Checkpoint with targeted wrong-answer feedback, and (5) Optional "Unbox Grad Proof" trigger.
4. **`katex-notation-linter/SKILL.md`**: Extract every LaTeX string across `src/content/` and compile via `katex.renderToString(..., { throwOnError: true, strict: "error" })`; flag notation drift against the canonical symbol table.
5. **`checkpoint-dossier/SKILL.md`**: Run `npm run typecheck`, `npm run test`, `npm run lint:katex`, and `npm run build`, capture headless Playwright screenshots (`1440×900`) verifying zero console/page errors, and format the Checkpoint Approval Dossier (Section 8).

---

## 6. Curriculum Architecture Summary

* **Prologue (Module 0 — Flight Check):** 4-question diagnostic gate + 4 mini-widgets: **0.1 Compass** ($re^{i\theta}$ rotation + Logarithmic Clock toggle $n^{-it} = e^{-it\ln n}$ showing $\ln n$ angular speed), **0.2 Infinite Box** ($\sum r^n$ geometric wall paired with $\sum \frac{1}{n}$ drift vs. alternating $\sum \frac{(-1)^{n-1}}{n} = \ln 2$ conditional lock-in), **0.3 Wave Synthesizer** (4-harmonic square step), **0.4 Atomic Sieve** (unique prime factorization).
* **Act I — The Rigid Canvas:** Conformal $w = z^2$ grid warper + $90^\circ$ protractor breaking at $z = 0$; Three.js 3D surface toggling between harmonic $\operatorname{Re}(z^2 + c)$ ($\nabla^2 u = 0$ true saddle) and subharmonic modulus tent $|z^2 + c|$ (Maximum Modulus: zero interior peaks, interior minima staked to sea level $|f(z)| = 0$); **Identity Theorem fog lock** contrasting floppy real $C^\infty$ splines against crystal-rigid $90^\circ$ conformal grids so Act II's continuation is understood as unique.  
  * **Unbox I-G:** *The Winding Lasso* (Cauchy's Integral Formula & Argument Principle $Z - P$).
* **Act II — Breaking Through the Wall:** Polygonal vector chain comparing divergent $\zeta$ ($+1, +1, \dots$) vs. coiling $\eta$ ($+1, -1, \dots$) across $\operatorname{Re}(s) = 1$; $\Gamma(x+1)$ curve inspector ($(\frac{1}{2})! \approx 0.886 < 1$, $(-\frac{1}{2})! = \sqrt{\pi} \approx 1.772$, Bohr–Mollerup, plus Mellin bridge $n^{-s}\Gamma(s) = \int_0^\infty x^{s-1}e^{-nx}\,dx$ foreshadowing Act III's archimedean factor); Dirichlet $\eta(s) = (1 - 2^{1-s})\zeta(s)$ revealing the true simple pole at $s = 1$ ($\eta(1) = \ln 2 \neq 0$) while showing $\eta$-zeros cancel fake poles at $s = 1 + \frac{2\pi i k}{\ln 2}$ ($k \neq 0$).  
  * **Unbox II-G:** *The Branch-Cut Dodger* (Hankel keyhole contour continuation).
* **Act III — The Mirror and the Ghosts:** Interactive plane-folding widget for $\xi(s) = \xi(1-s)$ locking onto $\operatorname{Re}(s) = \frac{1}{2}$; $\sin(\pi s/2)$ X-ray showing pole-zero cancellation against $\Gamma(1-s)$ at $s = 2, 4, 6, \dots$ while isolating surviving trivial zeros ($-2, -4, -6, \dots$); Critical Strip shutter ($0 < \operatorname{Re}(s) < 1$) + **Zero-Quartet Collision** demo ($\sigma_0 \pm i\gamma, (1-\sigma_0) \pm i\gamma$: simple zeros on the mirror line cannot step off alone without colliding, while noting Davenport–Heilbronn counterexamples motivate Act IV's Euler product).  
  * **Unbox III-G:** *The Time-Inversion Splitter* (Poisson summation on Jacobi $\theta(1/t) = \sqrt{t}\,\theta(t)$).
* **Act IV — The Prime Synthesizer (Hero Climax):** Interactive Euler Product Sieve ($\prod (1-p^{-s})^{-1} = \sum n^{-s}$) + logarithmic derivative bridge $-\frac{\zeta'}{\zeta} = \sum \Lambda(n)n^{-s}$ ($\ln$ turns products into sums; $-\frac{d}{ds}\ln\zeta$ turns silent zeros into unit-residue resonance poles); **Hero Widget: Prime Staircase Tuner** reconstructing $\psi(x)$ from $N \in [0, 200]$ zeros with **"Isolate Single Zero Wave"** toggle ($-\frac{2x^{\sigma_0}}{|\rho|}\cos(\gamma\ln x - \arg\rho)$ separating logarithmic frequency $\gamma$ from envelope $x^{\sigma_0}$) + **Sabotage Slider** dragging $\operatorname{Re}(\rho_1)$ off $\frac{1}{2}$ to show $x^{\sigma_0}$ rogue-wave error blowup.  
  * **Unbox IV-G:** *Perron Contour Sweeper* (Hadamard factorization + Bromwich line harvesting residues at $s = 1, \rho_k, 0, -2n$).
* **Act V — The Unsolved Frontier (Undergrad Finale):** $2\times 2$ complex matrix playground with **"Enforce Hermitian ($H = H^\dagger$)"** toggle, 3-line real-eigenvalue proof, and live gap formula $\Delta\lambda = \sqrt{(a-d)^2 + 4b^2 + 4c^2}$ revealing codimension-3 level repulsion vs. 1D Poisson crossings; **Clump Detector** showing local density unfolding before comparing Poisson points vs. 200 verified zeta zeros vs. GUE $1 - (\frac{\sin \pi u}{\pi u})^2$.
* **Act VI — Pushing Back the Wall (Grad Track 2):** **The Trig Shield** ($3 + 4\cos\theta + \cos 2\theta = 2(1+\cos\theta)^2 \ge 0$ visualized as a 3-probe tug-of-war at $\sigma, \sigma+it, \sigma+2it$ where a hypothetical order-4 zero crushes the order-3 pole at $s=1$, proving $\zeta(1+it) \neq 0$); Riemann–von Mangoldt $N(T)$ counter; Dirichlet $L(s, \chi_4)$ mod-4 prime race highlighting prime-square Chebyshev bias.
* **Act VII — Hyperbolic Drums & Trace Formula (Grad Track 3):** Modular orbifold geodesic portal-gluing simulator on $\operatorname{SL}_2(\mathbb{Z})\backslash\mathbb{H}$ (with conformal $\mathbb{H} \leftrightarrow \mathbb{D}$ toggle) + 4-row **Spectral Rosetta Stone** linking primitive closed geodesics ($\ell = 2\ln N(\gamma_0)$) to Selberg eigenvalues $\lambda_k = \frac{1}{4} + r_k^2$ (and off-line zeros to $\lambda_k < \frac{1}{4}$); unbounded operator deficiency indices & Berry–Keating $H = xp$ density.
* **Act VIII — The Twin World Where RH Is Solved (Grad Track 3):** **Frobenius Radar** computing exact $\#E(\mathbb{F}_q)$, $\#E(\mathbb{F}_{q^2})$, and $P(T) = 1 - a_q T + qT^2$ for selectable $q \in \{5, 7, 11, 13\}$ and $(a, b)$, paired with a conformal $T = q^{-s}$ inset wrapping $\operatorname{Re}(s) = \frac{1}{2}$ onto the Weil circle $|\alpha_i| = \sqrt{q}$ and explaining how the geometric Frobenius map $(x,y) \mapsto (x^q, y^q)$ unlocks the proof.
* **Act IX — The Missing Geometry of $\mathbb{Z}$ (Grad Track 3):** **Adelic Telescope** snapping $2$-adic, $3$-adic, $5$-adic ultrametric balls together with $\mathbb{R}$ on concrete rationals to verify the product formula $\prod_{p \le \infty} |x|_p = 1$ (revealing $\pi^{-s/2}\Gamma(s/2)$ in Tate's Thesis as the local Euler factor at $p = \infty$), alongside a geometric contrast between the 2D surface $C \times_{\mathbb{F}_q} C$ and collapsed 1D $\operatorname{Spec}(\mathbb{Z}) \times \operatorname{Spec}(\mathbb{Z}) = \operatorname{Spec}(\mathbb{Z})$ (Arakelov compactification & the $\mathbb{F}_1$ bottleneck).

---

## 7. Staged Approval Checkpoints

### Checkpoint 0: Project Setup & Environment Sanity *(Setup Only — Zero Curriculum Code)*
* **Agents:** `orchestrator-architect`, `qa-auditor`
* **Scope:**
  1. Initialize Vite + React 19 + TypeScript + Tailwind CSS directly in the `riemann-game` root (`"name": "riemann-game"`), preserving `.git`.
  2. Install dependencies: `three`, `@types/three`, `gsap`, `katex`, `@types/katex`, `lucide-react`, `vitest`, `@playwright/test`.
  3. Create the complete directory scaffold from Section 3 and populate all 5 workspace skill files under `.agent/skills/*/SKILL.md`.
  4. Configure Python environment (`scripts/requirements.txt` pinning `mpmath`; create `.venv` ignored by `.gitignore` if `mpmath` is not globally available) and verify `mpmath.zetazero(1)`.
  5. Configure `package.json` scripts: `dev`, `build`, `typecheck`, `test`, `lint:katex`, `gen:math`.
  6. Add a placeholder Vitest smoke test (`tests/smoke.test.ts`) and a minimal **Sanity Boot Page** in `src/App.tsx` rendering: (a) KaTeX $\zeta(s) = \sum_{n=1}^\infty n^{-s}$, (b) a DPR-aware 2D Canvas coordinate grid, and (c) a rotating Three.js wireframe cube with verified disposal on unmount.
* **Exit Gate:** `npm run typecheck`, `npm run test`, `npm run build`, and `mpmath.zetazero(1)` all pass; headless screenshot of Sanity Boot Page confirms zero console errors. **HARD STOP.**

### Checkpoint 1: Mathematical Core & Ground-Truth Data Pipeline
* **Agents:** `math-core-engineer`, `qa-auditor`
* **Scope:** Implement `scripts/generate_math_data.py`, commit `zeta_zeros.json`, `primes.json`, and `verification_fixtures.json` to `src/data/generated/`, and build + test `src/math/` (`complex.ts`, `gamma.ts`, `zeta.ts` including partial Dirichlet/$\eta$ chains, `explicitFormula.ts` including single-zero pair harmonic waves, `spectral.ts` including unfolding & $2\times 2$ Hermitian gap helpers, `finiteFields.ts`, `hyperbolic.ts` for $\mathbb{H} \leftrightarrow \mathbb{D}$ Cayley transforms & modular geodesics, and `padic.ts` for $v_p(x)$, $|x|_p$, and the adelic product formula).
* **Exit Gate:** 100% Vitest parity pass against `mpmath` fixtures ($< 10^{-8}$ error on critical strip, exact integer Weil bounds, exact rational $\prod_{p \le \infty} |x|_p = 1$, hyperbolic isometry invariants) and $\psi(x)$ evaluation over 400 samples $\times$ 100 zeros completes in $< 4\text{ ms}$. **HARD STOP.**

### Checkpoint 2: Application Shell, Atlas Skill Tree & Prologue (Module 0)
* **Agents:** `orchestrator-architect`, `viz-webgl-engineer`, `curriculum-author`, `qa-auditor`
* **Scope:** Build the 3-Zone Workspace Shell, Track Selector, `localStorage` persistence, interactive Atlas Skill Tree, and Module 0 (4-question Flight Check diagnostic + Widgets 0.1–0.4 including the $n^{-it} = e^{-it\ln n}$ Logarithmic Clock and conditional vs. absolute convergence bridge).
* **Exit Gate:** Pass/fail routing tested end-to-end; strict KaTeX lint passes; Atlas & Prologue screenshots verified. **HARD STOP.**

### Checkpoint 3: Acts I & II + Unbox Chambers I-G & II-G
* **Agents:** `viz-webgl-engineer`, `curriculum-author`, `qa-auditor`
* **Scope:** Implement Act I ($w = z^2$ conformal protractor, Three.js $\operatorname{Re}(z^2 + c)$ harmonic saddle $\leftrightarrow |z^2 + c|$ modulus tent toggle, Identity Theorem floppy-spline vs. rigid-grid fog lock, Unbox I-G Winding Lasso) and Act II ($\zeta$ vs. $\eta$ polygonal spiral arm, $\Gamma(x+1)$ & Mellin bridge inspector, Dirichlet $\eta(s)/(1-2^{1-s})$ true pole vs. cancelled fake-pole explorer, Unbox II-G Hankel keyhole).
* **Exit Gate:** 60fps interaction, clean Three.js unmount disposal, zero KaTeX lint errors, visual screenshots approved. **HARD STOP.**

### Checkpoint 4: Acts III & IV + Unbox Chambers III-G & IV-G *(Hero Climax)*
* **Agents:** `viz-webgl-engineer`, `curriculum-author`, `qa-auditor`
* **Scope:** Implement Act III ($\xi(s) = \xi(1-s)$ fold, $\sin(\pi s/2)$ vs. $\Gamma(1-s)$ pole-zero cancellation X-ray, Critical Strip shutter + Zero-Quartet collision demo, Unbox III-G Jacobi $\theta$ splitter) and Act IV (Euler Product Sieve & $-\zeta'/\zeta$ pole-resonance bridge, Hero Prime Staircase Tuner with $N \in [0, 200]$ slider, Isolate Single Zero Wave toggle, and $\operatorname{Re}(\rho_1)$ Sabotage Slider, Unbox IV-G Perron Contour Sweeper).
* **Exit Gate:** Smooth real-time scrubbing on Hero Widget; exact visual alignment between reconstructed $\psi(x)$ and prime-power jumps over $x \in [2, 50]$. **HARD STOP.**

### Checkpoint 5: Acts V & VI (Spectral Intuition & Analytic Number Theory)
* **Agents:** `viz-webgl-engineer`, `curriculum-author`, `qa-auditor`
* **Scope:** Implement Act V ($2\times 2$ Hermitian eigenvalue trap + 3-line proof + codimension-3 $\Delta\lambda$ repulsion bridge + unfolded GUE vs. Poisson Clump Detector) and Act VI (3-probe Trig Shield $3 + 4\cos\theta + \cos 2\theta \ge 0$, Riemann–von Mangoldt $N(T)$ counter, Dirichlet $L(s, \chi_4)$ mod-4 prime race with Chebyshev bias).
* **Exit Gate:** All numerical assertions verified; Track 2 gating verified; zero console/KaTeX errors. **HARD STOP.**

### Checkpoint 6: Acts VII, VIII & IX (Modern Graduate Frontier)
* **Agents:** `viz-webgl-engineer`, `curriculum-author`, `qa-auditor`
* **Scope:** Implement Act VII ($\operatorname{SL}_2(\mathbb{Z})\backslash\mathbb{H}$ geodesic portal simulator with $\mathbb{H} \leftrightarrow \mathbb{D}$ toggle & Spectral Rosetta Stone), Act VIII (Frobenius Radar over $\mathbb{F}_q$ with $T = q^{-s}$ conformal inset proving $|\alpha_i| = \sqrt{q}$), and Act IX (Adelic Telescope verifying $\prod_{p \le \infty} |x|_p = 1$, Tate's Thesis archimedean factor, and $C \times_{\mathbb{F}_q} C$ vs. $\operatorname{Spec}(\mathbb{Z})$ surface comparison).
* **Exit Gate:** Finite-field point counter, adelic product formula, and hyperbolic transforms pass unit tests across all selectable inputs; zero WebGL context exhaustion across route changes. **HARD STOP.**

### Checkpoint 7: Full Cross-Track QA, Polish & Production Release
* **Agents:** `qa-auditor`, `orchestrator-architect`
* **Scope:** Playwright E2E across all 3 tracks, responsive audit (`1280×800`, `1440×900`, `1920×1080`), WebGL/RAF leak check across sequential navigation of all 10 acts, code-splitting verification, and final production build.
* **Exit Gate:** Green across `typecheck`, `test`, `lint:katex`, Playwright E2E, and `vite build`. **FINAL APPROVAL.**

---

## 8. Checkpoint Approval Dossier Template

Every checkpoint handoff must follow this exact structure before halting:

```markdown
## Checkpoint [N] Approval Dossier — `riemann-game`
1. **Files Created / Modified:** (concise tree or summary)
2. **Verification Results:**
   - `npm run typecheck`: PASS / FAIL
   - `npm run test`: PASS / FAIL (test count + timing)
   - `npm run lint:katex`: PASS / FAIL (from CP 2+)
   - `npm run build`: PASS / FAIL (bundle summary)
   - Python / Special Checks: (e.g., `mpmath.zetazero(1)` or Playwright E2E)
3. **Visual Proof:** Attached screenshots at `1440×900` + console error count (`0`)
4. **Deviations / Risks / Notes:** (explicitly list any deviations or `None`)
5. **Status:** HALTED — Awaiting `APPROVED` to proceed to Checkpoint [N+1].
```
