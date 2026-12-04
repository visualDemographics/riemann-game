# Level 16 — Alternating Rescue ($\eta(1) = \ln 2$)

Edit this file and save—Vite hot-reloads Level 16 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 16 // ALTERNATING RESCUE"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E2 · DIRICHLET ETA"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub N to watch the zig-zag bracket ln 2"` |
| `zigzag-path` | `flow` | `200, 240, 1520, 580` | Alternating partial sums `1, 1 - 1/2, 1 - 1/2 + 1/3, ...` oscillating |
| `ln2-target` | `panel` | `200, 480, 1520, 80` | Forest Pine horizontal limit line at `ln 2 ≈ 0.6931` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@eta` | `zigzag-path, ln2-target` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Flip Even Terms Negative` | `fit(zigzag-path, pad=80)` | `zigzag-path` | `ln2-target` | `@hud` | `trace(zigzag-path, #1D4E89)` |
| `2` | `2 · Nested Brackets Trap ln 2` | `fit(@eta, pad=80)` | `@eta` | `-` | `@hud` | `pulse(ln2-target)` |
| `3` | `3 · Conditional Convergence` | `fit(@eta, pad=76)` | `@eta` | `-` | `@hud` | `pulse(zigzag-path, ln2-target)` |
| `4` | `4 · Explore Alternating Rescue` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Flip Every Even Term and Watch Chaos Turn Calm` | `$1 - \frac{1}{2} + \frac{1}{3} - \frac{1}{4} + \dots$` | `ALTERNATING HARMONIC SERIES :: \eta(1) = \sum_{n=1}^{\infty} \frac{(-1)^{n-1}}{n}` | `Take the exact same divergent harmonic series $1 + \frac{1}{2} + \frac{1}{3} + \cdots$ that blew up in Level 14, and make just one tiny tweak: flip every even term negative. // Instead of marching blindly uphill forever, the partial sum steps forward, then back, then forward—turning runaway divergence into a disciplined zig-zag.` | `Watch what happens to the size of each back-and-forth swing.` |
| `2` | `A Narrowing Corridor Around $\ln 2$` | `$\eta(1) = \ln 2 \approx 0.6931$` | `LEIBNIZ CONVERGENCE :: 1 - \frac{1}{2} + \frac{1}{3} - \frac{1}{4} + \cdots = \ln 2` | `Because each step $\frac{1}{n}$ is strictly smaller than the step right before it, the zig-zag can never overshoot its previous turning point. // The upper and lower bounds pinch together like a vise around a single exact target: $\ln 2 \approx 0.6931$, a classic triumph of Leibniz's alternating series test.` | `Remember this trick—it is about to crack open the wall at $\operatorname{Re}(s) = 1$.` |
| `3` | `Our Smuggling Key Across $\operatorname{Re}(s) = 1$` | `$\eta(s) = (1 - 2^{1-s})\zeta(s)$` | `DIRICHLET ETA BRIDGE :: \eta(s) = (1 - 2^{1-s})\,\zeta(s)` | `Simply alternating $+ - + -$ rescued the harmonic series right at the forbidden boundary $s = 1$, giving it a clean finite value. // In just four levels, this exact alternating cancellation will become our smuggling key—carrying $\zeta(s)$ past the vermilion wall and straight into the Critical Strip.` | `Scrub $N$ live to watch the zig-zag tighten onto $\ln 2$.` |
| `4` | `Interactive Zig-Zag Explorer` | `$N \in [2, 30]$` | `ALTERNATING CORRIDOR :: \lvert S_N - \ln 2 \rvert < \frac{1}{N+1}` | `**Try this:** Slide $N$ from $2$ up to $30$ and watch the alternating polyline oscillate above and below the Forest Pine $\ln 2$ line with smaller and smaller swings. // **Notice:** at every step $N$, the true limit $\ln 2$ is guaranteed to sit trapped between $S_N$ and $S_{N+1}$—cancellation is doing the heavy lifting that magnitude alone couldn't.` | `Alternating signs cancelled drift in 1D by flipping $180^\circ$ back and forth. What happens when we chain Chapter 1's **spinning complex atoms** $n^{-s}$ head-to-tail in 2D? In **Level 17**, the sum coils into a lighthouse spiral.` |
