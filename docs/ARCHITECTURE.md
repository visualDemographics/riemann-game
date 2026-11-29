# Architecture & Technical Stack Decisions — `riemann-game`

This document records the cross-cutting technical decisions (**why**) behind *The Prime Frequency*. Domain-specific enforceable rules (**how**) live in `.agent/skills/*/SKILL.md`, release/hosting guidance lives in `docs/DEPLOYMENT.md`, and checkpoint scope (**what / when**) lives in `CONTRACT.md`.

---

## 1. Stack Fit & Dependency Discipline

No additional runtime npm packages are needed beyond the Checkpoint 0 baseline (`react`, `three`, `gsap`, `katex`, `lucide-react`).

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **Offline Ground Truth** | Python 3 + `mpmath` (`mp.dps = 30`) $\to$ JSON | Deterministic fixtures (`zeta_zeros.json`, `primes.json`, `verification_fixtures.json`) with zero runtime WASM/Pyodide payload. |
| **Runtime Math** | Pure TypeScript (`Float64` + ES2022 `BigInt`) | Sub-millisecond evaluation (`< 4 ms` for 400 samples $\times$ 100 zeros) when paired with log-space `lnGamma` and normalized Borwein weights. |
| **2D Visualization** | HTML5 2D Canvas + HTML/KaTeX overlay | ~90% of curriculum widgets are planar/conformal diagrams requiring crisp vector strokes, immediate hit-testing, and zero WebGL context limits. |
| **3D Visualization** | Three.js (`React.lazy` + `OrbitControls`) | Isolated strictly to true 3D surface widgets (Act I $\operatorname{Re}(z^2+c) \leftrightarrow |z^2+c|$) so Track 1's initial load stays fast. |
| **Typesetting** | KaTeX (`throwOnError: true, strict: "error"`) | Synchronous `renderToString` (~100× faster than MathJax), essential for interactive slider readouts. |

---

## 2. Architecture Decision Records (ADRs)

### ADR-01: Log-Space Functional Equation & Adaptive Borwein Weights
* **Context:** The 200th zeta zero lies near $\gamma_{200} \approx 396.38$. In IEEE-754 `Float64`, $|\Gamma(\sigma + it)| \asymp e^{-\frac{\pi}{2}|t|}$ approaches underflow past $|t| \approx 400$ while $|\sin(\frac{\pi s}{2})| \asymp e^{+\frac{\pi}{2}|t|}$ overflows. Fixed-$n$ Borwein $\eta(s)$ also loses precision as $|t|$ grows.
* **Decision:**
  1. Implement complex Lanczos `lnGamma(s)` in log-space as the primary primitive in `src/math/gamma.ts`.
  2. Evaluate the functional-equation factor $\chi(s) = 2^s \pi^{s-1} \sin(\frac{\pi s}{2}) \Gamma(1-s)$ in log-space so the $\mp\frac{\pi}{2}t$ terms cancel analytically before `exp()`.
  3. Scale Borwein's term count adaptively ($n \approx \lceil 0.9|t| + 14 \rceil$) and compute normalized monotonic weights $w_k = (d_n - d_k)/d_n \in [0, 1]$ in log-space to avoid `Float64` overflow and cancellation.
  4. Use native `BigInt` rational pairs `{ num: bigint; den: bigint }` in `src/math/padic.ts` and exact integer modular arithmetic in `src/math/finiteFields.ts`.

### ADR-02: 2D Field Rendering & Hybrid `<MathViewport>` Overlay
* **Context:** Per-pixel JavaScript `zeta(s)` evaluation on a `DPR = 2` canvas ($\sim 10^6$ pixels) drops below 5 fps, and `ctx.fillText()` cannot render canonical KaTeX notation or accessible drag handles.
* **Decision:**
  1. Render 2D scalar/phase fields on a coarse offscreen buffer (e.g., `120×80` Float32 grid) upscaled via `ctx.drawImage`, or via a WebGL fragment shader when full-resolution domain coloring is required.
  2. Standardize a shared `<MathViewport>` wrapper pairing `<canvas>` with a `pointer-events-none` HTML/KaTeX label layer and accessible interactive handles driven by a single `worldToScreen(x, y)` transform.

### ADR-03: 60fps Scrubbing & Animation Ownership
* **Context:** Continuous slider scrubbing ($N \in [0, 200]$, $\sigma_0 \in [0.5, 0.99]$) at 60–120 Hz can stall frames if it re-renders static KaTeX theory blocks or thrashes `ResizeObserver`.
* **Decision:**
  1. Wrap static `KatexBlock` components in `React.memo` and drive continuous Canvas redraws via refs / `requestAnimationFrame` inside widgets; commit only discrete state milestones to top-level React state.
  2. Enforce strict animation ownership: **Tailwind CSS** for UI chrome (drawers, modals), **GSAP** (`gsap.context()`) for choreographed mathematical parameter tweens (`{ fold: 0 } -> { fold: 1 }`), and never tween Canvas container layout dimensions (`width`/`height`).

### ADR-04: Code-Splitting & Bundle Budget
* **Context:** Unsplit Vite builds bundle Three.js (~600 kB min) into the entry chunk.
* **Decision:** Configure `build.rollupOptions.output.manualChunks` in `vite.config.ts` (`three`, `katex`, `vendor`) and dynamically import Three.js acts with `React.lazy`, targeting `< 90 kB` gzipped for the initial application shell.

### ADR-05: Zero-Dependency URL Hash Router
* **Context:** Pure in-memory `useState` routing loses active act/track context on reload and complicates Playwright E2E deep-linking.
* **Decision:** Implement a lightweight typed URL hash router in `src/app/router.ts` (e.g., `#/atlas`, `#/prologue/0.1`, `#/act/4`) synchronized with `window.location.hash` and `localStorage` track progress—providing browser Back/Forward, reload persistence, and direct Playwright test navigation without adding `react-router`.
