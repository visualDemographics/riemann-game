# Antigravity Execution Contract: `riemann-game` (*The Prime Frequency*)

## 1. Project Identity, Mission & Tech Stack
- **Repository / Package Name:** `riemann-game`
- **Application Title:** *The Prime Frequency: A 100-Level Visual Journey Through the Riemann Hypothesis*
- **Mission:** Build an engine-driven, deeply hand-held, 100-level interactive mathematical cinema (**10 Worlds × 10 Micro-Levels**) guiding audiences with basic calculus and algebra—without steep jumps or formal-proof syntax—from 1D complex rotations to base $\zeta(s) = \sum_{n=1}^\infty n^{-s}$, through the complete animated derivation of the functional equation $\zeta(s) = 2^s\pi^{s-1}\sin\!\left(\frac{\pi s}{2}\right)\Gamma(1-s)\zeta(1-s)$, and onward to prime synthesis, spectral theory, and the modern graduate frontier.
- **Out of Scope:** Formal verification / Lean 4 syntax (zero Lean dependency).
- **Core Tech Stack:** React 19, TypeScript (`strict: true`), Vite (with Markdown HMR), Tailwind CSS, Three.js (PBR WebGL), Semantic SVG (`1920×1080` scene graph), HTML5 2D Canvas, GSAP, KaTeX, Lucide React, Vitest, Playwright, and Python 3 (`mpmath`) for offline numerical ground-truth generation.

---

## 2. Global Invariants & Mathematical Ground Truth

1. **Zero Fake Math (Verified Numerical Parity):**
   - Never substitute cartoon approximations or hand-drawn illustrative curves where exact mathematics is computable.
   - Reference datasets (first 200 non-trivial zeros $\gamma_k$, primes and $\Lambda(n)$ up to $10{,}000$, and cross-plane verification fixtures) are generated deterministically by `scripts/generate_math_data.py` (`mp.dps = 30`) into `src/data/generated/`.
   - Runtime TypeScript evaluators in `src/math/` must pass Vitest parity suites:
     - $\zeta(s)$ relative error $< 10^{-8}$ on the critical strip.
     - $\Gamma(s)$ relative error $< 10^{-11}$.
     - Chebyshev $\psi(x)$: 400 samples × 100 zeros in $< 4\text{ ms}$.
     - Elliptic curve point counting $\#E(\mathbb{F}_{q^n})$: exact integer equality, $|a_q| \le 2\sqrt{q}$, $|\alpha_i| = \sqrt{q}$.
2. **Engine-Driven Scale (Zero Copy-Paste Pages):**
   - Build 8 reusable PBR Visual Engines (`src/engines/E1..E8`) driven by 100 hot-reloaded Markdown Scene Specs (`docs/levels/level_001_*.md` … `level_100_*.md`).
3. **WebGL, Canvas & Bundle Hygiene:**
   - Enforce `ResizeObserver`, `devicePixelRatio <= 2`, $\ge 60\text{ fps}$ interactive scrubbing, and deterministic cleanup (`cancelAnimationFrame`, GSAP `.revert()` / `.kill()`, Three.js `.dispose()`).
   - Lazy-load heavy engines (`React.lazy`).
4. **Hard-Stop Approval Protocol:**
   - Halt at the end of every World Checkpoint (`W0` through `W10` + Final Release) and present the Checkpoint Approval Dossier before continuing to the next world.
5. **Feedback-to-Regression-Test Discipline & World-Scoped QA:**
   - Every iteration triggered by user feedback (visual geometry, animation timing/direction, KaTeX rendering, layout/controls, or math parity) **must** be crystallized into an automated unit test (`tests/`), linter rule (`scripts/lint_*.ts`), or Playwright E2E assertion (`scripts/qa/verify.mjs`) before the change is considered complete.
   - E2E QA is organized by **Chapter / World** (`w0` Overture, `w1` `L01–L10`, `w2` `L11–L20`, `w3` `L21–L30`, …): use `npm run qa:changed` (or `npm run qa:w0` / `qa:w1` / `qa:w2` / `qa:w3`) to run QA only for the relevant changed world during iteration, and `npm run test:e2e` for full checkpoint sign-off.

---

## 3. Visual Stage, Scene Graph & Animation Contract

### 3.1 Two-Column Archival Folio Workspace (Left Narration & Formulas | Right Stage & Navigation)
- **Left Column (`NarrationPane`, `420px–440px`):** Archival Folio plate (`#FCFBF7`) displaying the current beat's eyebrow, mechanism-stating serif **Title**, quantitative KaTeX **Chips**, essay-style **Narrative** prose (splitting paragraphs on `//`, with inline `$...$` KaTeX), a dedicated **Display KaTeX Formula Card** (`Label :: $...$`), an optional **Formula Anatomy** factor breakdown, and a **Segue / Bridge** box at the bottom. Every level's final (`Explore Full`) step **must** include a `Segue` connecting the current discovery to the upcoming level or overarching 100-level question.
- **Right Column (`16:9` Virtual Stage + Docked Navigation):** Full-width 16:9 virtual stage (`0 0 1920 1080`) with a compact `.story-ribbon` navigation & live-controls dock directly beneath the stage (step timeline tabs, `Prev`/`Next`, `Next Level (LXX) →` on the final step, and live sliders).
- Keep SVG `<text>` annotations natively anchored inside the SVG coordinate system; apply strict KaTeX typesetting in the HTML Left Narration Pane (`Title`, `Chips`, `Narrative`, `Formula`, `Formula Anatomy`, and `Segue`).

### 3.2 Hybrid Scene Graph & Atomic Object Binding
- Two synchronized layers in `1920×1080` space:
  1. **PBR Three.js / WebGL Layer (`src/engines/`):** Archival Folio plate backdrop (`#FCFBF7`), hairline reference rings, emissive vectors, volumetric wave sheets, and 3D geometry.
  2. **Semantic SVG Layer:** `#layer-topology`, `#layer-flows`, and `#layer-annotations`.
- Every `<text>` in `#layer-annotations` binds to its owning geometry via `data-owner="<id>"`.

### 3.3 Mise-en-Scène, Cinematography & Martini Glass Pacing
- **Three-Plane Depth Separation:** Foreground (`Show: 1.0`), Midground (`Dim: 0.18`), Off-stage (`Hide: 0.0`).
- **Palette (Archival Folio & Riemann Monograph):** `#F7F4EC` paper, `#EFECE3` linen chrome, `#FCFBF7` plate stage, `#D8D2C5` rules, `#1A1917` ink, `#5E5A52` muted, `#1D4E89` Prussian Blue (inputs/waves), `#B07D2B` Burnished Brass (bridges/continuation), `#2D6A4F` Forest Pine (convergence/bounds), `#C0392B` Vermilion (poles/barriers/sabotage).
- **Frustum Hygiene:** Every step using `fit(...)` must put `@hud` in `Hide`; restore `@hud` (`Show: *`) only on `Camera: full`.
- **Martini Glass Arc:** Step 1 hook (`fit(...)`) -> Steps 2..N-1 guided sequence -> Final Step open exploration (`Camera: full`, `Show: *`, `Dim: -`, `Hide: -`, `Animate: reset`, plus a **Next Level** progression button when the next level is available).
- **Kinetic & Live-Control Contract:** Every `spin(...)` / `sweep(...)` target in an SVG engine must declare an explicit `data-origin` pivot; because SVG `y` points downward, counterclockwise math rotations must use `spin(id, 0, speed, fromDeg)` when landing on a pre-rendered target angle (and negative SVG degrees when rotating away from `0°`) so arrows never overshoot their arcs or labels. Animate `<line>` endpoints directly in `sweep(...)` (never `<g>` transform scaling, which distorts strokes/arrowheads), hide redundant static end-position vectors during rotation/scaling, use `trace(pathId, color, followerId)` when an arrow tip must track a curve (`L08`, `L10`), and auto-frame partial-sum spirals with an auto-fitted **Optical Magnifier Loupe** (`L17`, `L18`). Every final-step slider must be verified end-to-end to mutate stage geometry, use the shared zero-jitter `<ControlSlider>` layout (static label $\to$ `<input type="range">` with `shrink-0 touch-none` $\to$ fixed-width `tabular-nums` value readout so crossing zero or digit boundaries produces `0px` horizontal drift), and keep `KeyN` / `KeyI` shortcuts active when a range slider has focus.
- **SVG Marker, Clipping & Contrast Hygiene:** Always reference only defined `ObservatoryStage` arrow markers (`#arrow-blue`, `#arrow-pine`, `#arrow-brass`, `#arrow-red`), wrap all panel curves and magnifier loupes in explicit `<clipPath>` elements so extreme slider values never overflow, color-code orthogonal basis directions consistently (`Δx`/$u$ Prussian Blue, `iΔy`/$v$ Forest Pine), pair analytic invariants with a Vermilion counter-example contrast (`Shear p`, `tweak k`, or signed canceling area lobes), and use `#FCFBF7/95` plates with `#1A1917` ink (never low-contrast yellow text) for 3D overlays and compact corner Deep Dive pills.
- **Interactive 3D Companion Views:** Whenever a 2D map represents a surface, modulus, potential, or pole landscape (e.g., 3D saddles, Gaussian domes, modulus bowls, volcanic poles, crystal sheets), pair it with a drag-to-orbit 3D projection (`3D` / `Top` / `Side` camera presets + one-shot Top-Down $\to$ 3D intro glide) and verify right-handed rotation signs match the vector field's circulation sign.
- **Storytelling Depth Floor:** Every narration beat must have $\ge 2$ paragraphs (via `//`), $\ge 42$ words, and zero raw backticks in prose, enforced by `tests/scene/parseSceneSpec.test.ts`.

### 3.4 Bidirectional State Determinism & Accessibility
- Pure keyframe states (`Show`, `Dim`, `Hide`) with clean rollback on `1 → 3 → 1 → 4 → 2` (zero leftover packet dots, stuck bars, or half-drawn strokes).
- Keyboard navigation: `Space`/`ArrowRight` (next), `ArrowLeft` (prev), `I` (Object ID Inspector). Respect `prefers-reduced-motion: reduce`.

### 3.5 Hot-Reloaded Markdown Spec Format & Animation DSL
All 100 levels live in `docs/levels/level_XXX_<slug>.md` with 4 required tables and 1 optional table:
1. `## 1. Addressable Object Inventory` (`Object ID | Kind | BBox (x, y, w, h) | Visual Elements & Bound Labels Controlled`)
2. `## 2. Group Aliases (@alias)` (`Alias | Expands To`), always defining `@hud`
3. `## 3. Step Cue Sheet` (`Step | Label | Camera | Show | Dim | Hide | Animate`)
4. `## 4. Step Narration` (`Step | Title | Chips | Formula | Narrative | Segue`) — where `Formula` uses `Label :: \tex...` (or `-`), `Narrative` supports `//` paragraph breaks and `$...$` KaTeX, and the final step's `Segue` is mandatory.
5. `## 5. Formula Anatomy` *(optional)* (`Step | Factor | Role`) — breaks down key formula factors on rich beats.

Supported `Animate` primitives: `pulse`, `flow`, `grow`, `trace`, `reset`, `spin`, `sweep`, `morph`, `fold`.

---

## 4. Staged Approval Checkpoints (One Per World: `W0`–`W10` + Final)
- **W0 (`R0`):** Scene Runtime, Level 000 Landing Page & Visual Gold Standard (`L00`, `L01`, `L10`, `L18` vertical slice)
- **W1:** World 1 Complete — Complex Numbers & Spinning Atoms (`L01–L10`, Chapter 1 Cover, Engine `E1`)
- **W2:** World 2 Complete — Geometric Series & Base $\zeta(s)$ (`L11–L20`, Chapter 2 Cover, Engine `E2`)
- **W3:** World 3 Complete — Conformal Calculus & Analytic Continuation (`L21–L30`, Chapter 3 Cover, Engine `E3`)
- **W4:** World 4 Complete — The Gamma Function $\Gamma(s)$ (`L31–L40`, Chapter 4 Cover, Engine `E4`)
- **W5:** World 5 Complete — Heat Flow, Poisson Summation & $\theta(t)$ (`L41–L50`, `src/math/theta.ts`, Chapter 5 Cover, Engine `E5`)
- **W6:** World 6 Complete — Global Convergence & Functional Equation (`L51–L60`, Chapter 6 Cover, Engine `E6`)
- **W7:** World 7 Complete — Euler Product & Prime Lattice (`L61–L70`, Chapter 7 Cover, Engine `E7`)
- **W8:** World 8 Complete — Explicit Formula & Resonant Zeros (`L71–L80`, Chapter 8 Cover, Engine `E7`)
- **W9:** World 9 Complete — Spectral Theory & GUE (`L81–L90`, Chapter 9 Cover, Engine `E8`)
- **W10:** World 10 Complete — $p$-Adics, Adeles & Finite-Field RH (`L91–L100`, Chapter 10 Cover, Engine `E8`)
- **Final Release:** 100-Level Automated QA, Reduced Motion & Production Release

---

## 5. Didactic & Mathematical Completeness Guarantees (9 Intuition Chains)

Every major analytic jump is anchored by a **Concrete / Physical $\to$ Continuous Bridge $\to$ RH Payoff** chain—with strict mathematical precision (zero white lies):

| # | Concrete Starting Point | Continuous / Physical Bridge | RH Mathematical Payoff | World / Levels |
| :--- | :--- | :--- | :--- | :--- |
| 0 | Galton Board & Pascal's Triangle ($n!, \binom{n}{k}$) | Normal bell $e^{-x^2}$ (2D polar $\sqrt{\pi}$) $\to$ Waiting times & Beta bridge $B(a,b)$ | $\Gamma(s)$, $\Gamma(\frac{1}{2}) = \sqrt{\pi}$, Euler Reflection & Legendre Duplication | World 4 (`L31–L40`) |
| 1 | Fair Coin Flips ($\pm 1$) | $\pm\sqrt{N}$ diffusion scale (Law of the Iterated Logarithm) | Möbius/Mertens walk $M(x) = O(x^{1/2+\varepsilon}) \iff \text{RH}$ (explicitly noting the Mertens conjecture $|M(x)|\le\sqrt{x}$ is false) | World 7–8 (`L70`, `L80`) |
| 2 | 2D Multiplication Grid ($2^a 3^b$) | 3D orthogonal prime lattice ($2^a 3^b 5^c$) | Euler Product $\sum n^{-s} = \prod_p (1 - p^{-s})^{-1}$ | World 7 (`L67`) |
| 3 | Steady 2D Water Flow & Equilibrium Membrane | Incompressible/irrotational flow (exact Cauchy–Riemann) + small-slope harmonic averaging ($\nabla^2 u = 0$, avoiding nonlinear soap-film overclaim) | Maximum Modulus Principle & Identity Theorem | World 3 (`L22–L29`) |
| 4 | Heat Spark on a Metal Ring ($S^1$) | Short-time wrapped Gaussians = long-time cosine cooling modes ($t = 4\pi\tau$) + 2-line Gaussian ODE | Poisson Summation & $\theta(1/t) = \sqrt{t}\,\theta(t)$ (zero Dirac delta hand-waving) | World 5 (`L43–L48`) |
| 5 | Walking Around a Lighthouse | Net beacon spin ($+360^\circ$ zero, $-360^\circ$ pole, $+720^\circ$ double zero) | Winding numbers, Argument Principle, Perron sweeper & $N(T)$ | World 3 (`L28`), World 8–9 (`L75`, `L83`) |
| 6 | Piano Octaves & Rhythmic Drum Beats | Logarithmic ruler ($\ln(ab) = \ln a + \ln b$) | Prime powers as periodic beats ($k\ln p$) & zeta zeros $\gamma_n$ as resonant frequencies of $\psi(x)$ | World 8 (`L72`, `L79`) |
| 7 | Coupled Springs + Complex Magnetic Phase | Real normal modes & avoided crossings (distinguishing real symmetric GOE $\propto u$ from time-reversal-broken complex Hermitian GUE $\propto u^2$) | Hilbert–Pólya ($H = H^\dagger$) & GUE pair correlation | World 9 (`L85–L90`) |
| 8 | Family Trees & $q \times q$ Pixel Clocks | Nested ultrametric disks + $\pm 2\sqrt{q}$ curve point error (echoing Chain #1) | $p$-adic balls, Adeles ($\prod |x|_p = 1$) & Finite-Field RH ($|\alpha_i| = \sqrt{q}$) | World 10 (`L94–L98`) |

- **World 6 Global Convergence (`L55`):** Explicitly demonstrates exponential $e^{-\pi v}$ decay crushing polynomial $v^{\sigma/2}$ growth on $[1, \infty)$ for every $s \in \mathbb{C}$, isolating $\frac{1}{s(s-1)}$ as the sole singularities.
