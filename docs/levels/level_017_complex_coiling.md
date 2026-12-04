# Level 17 — Complex Coiling ($\sum n^{-s}$)

Edit this file and save—Vite hot-reloads Level 17 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 17 // COMPLEX COILING"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E1 · SPIRAL SUM"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub σ and t to coil the head-to-tail chain"` |
| `coil-plane` | `panel` | `160, 170, 940, 740` | Complex w-plane hosting the head-to-tail zeta atom chain |
| `coil-link-1` | `vector` | `260, 230, 360, 120` | First real unit vector `+1` |
| `coil-link-2` | `vector` | `460, 260, 260, 260` | Second vector `+2^(-s)` bolted head-to-tail onto `+1` |
| `coil-link-3` | `vector` | `420, 340, 260, 260` | Third vector `+3^(-s)` bolted head-to-tail onto `+2^(-s)` |
| `coil-link-4` | `vector` | `380, 360, 240, 240` | Fourth vector `+4^(-s)` bolted head-to-tail onto `+3^(-s)` |
| `coil-angles` | `flow` | `260, 230, 780, 560` | Brass angle-turn arcs at each joint showing the clockwise bend `-t ln n` |
| `coil-chain` | `flow` | `260, 230, 780, 560` | Curved spiral extension `n = 5..4000` continuing smoothly from the tip of `+4^(-s)` |
| `coil-target` | `node` | `540, 380, 260, 240` | Burnished Brass limit bullseye `ζ(s)` inside the eye of the spiral |
| `coil-zoom` | `panel` | `1160, 170, 600, 740` | Live optical magnifier loupe zoomed directly onto the spiral eye around `ζ(s)` |
| `coil-zoom-chain` | `flow` | `1210, 250, 500, 500` | Magnified tail links (`n = 5..4000`) coiling into the glowing bullseye `ζ(s)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@first4` | `coil-link-1, coil-link-2, coil-link-3, coil-link-4` |
| `@coil` | `coil-plane, @first4, coil-angles, coil-chain, coil-target` |
| `@loupe` | `coil-zoom, coil-zoom-chain` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Chain Atoms Head-to-Tail` | `fit(coil-plane, @first4, pad=65)` | `coil-plane, @first4` | `-` | `@hud, coil-angles, coil-chain, coil-target, @loupe` | `sweep(coil-link-2, 0.01, 1.0, 0.25); sweep(coil-link-3, 0.01, 1.0, 0.95); sweep(coil-link-4, 0.01, 1.0, 1.65)` |
| `2` | `2 · Each Link Bends by -t ln n` | `fit(coil-plane, @first4, coil-chain, pad=65)` | `coil-plane, @first4, coil-angles, coil-chain` | `-` | `@hud, coil-target, @loupe` | `trace(coil-chain, #1D4E89); pulse(coil-angles)` |
| `3` | `3 · Zoom Into the Spiral Eye` | `fit(coil-zoom, coil-zoom-chain, pad=70)` | `coil-target, @loupe` | `coil-plane, @first4, coil-chain` | `@hud, coil-angles` | `trace(coil-zoom-chain, #B07D2B); pulse(coil-target)` |
| `4` | `4 · Explore Complex Coiling` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Chaining Spinning Zeta Atoms Head-to-Tail` | `$\sum_{n=1}^N n^{-\sigma} e^{-it\ln n}$` | `PARTIAL ZETA CHAIN :: S_N(\sigma + it) = \sum_{n=1}^{N} n^{-\sigma} e^{-it\ln n}` | `Now marry Chapter 1 and Chapter 2: bolt Level 10's spinning zeta atoms $1^{-s}, 2^{-s}, 3^{-s}, 4^{-s}, \dots$ head-to-tail like Level 5's robotic arm. // Each new link is shorter than the last by $n^{-\sigma}$ and rotates clockwise by its logarithmic phase $-t\ln n$, launching a geometric chain in the complex plane.` | `Watch what happens when all those slight clockwise turns accumulate.` |
| `2` | `Turning Angles Wind the Path Into a Coil` | `$t > 0 \implies \text{spiral}$` | `PHASE TURNING :: \Delta\theta_n = -t\bigl(\ln(n+1) - \ln n\bigr) \approx -\frac{t}{n}` | `Because $t > 0$ bends every consecutive link slightly clockwise, the chain refuses to march in a straight line—it curls gracefully around itself like a brass watchspring. // Notice how the first four links make bold, wide arcs before the shrinking tail winds into tighter and tighter loops.` | `Check where the eye of that watchspring settles.` |
| `3` | `Inside $\sigma > 1$, the Coil Locks Onto One Point` | `$\sigma > 1$` | `SPIRAL CONVERGENCE :: \lim_{N \to \infty} S_N(s) = \zeta(s) \quad (\sigma > 1)` | `Zoom into the Optical Magnifier Loupe around the eye of the spiral. // Whenever $\sigma > 1$, the link lengths $n^{-\sigma}$ shrink fast enough that the golden tail spirals cleanly straight into a single glowing bullseye: the exact value of $\zeta(\sigma + it)$.` | `Tighten and unwind the coil yourself with live $\sigma$ and $t$ sliders.` |
| `4` | `Interactive Spiral Coiler` | `$\sigma \in [1.10, 2.50]$ \| $t \in [1, 22]$` | `COMPLEX COILING :: \zeta(\sigma + it) = \sum_{n=1}^{\infty} \frac{e^{-it\ln n}}{n^\sigma}` | `**Try this:** Raise $t$ to watch the chain wind into tighter, faster loops inside the loupe; then lower $\sigma$ toward $1.10$ and watch the links swell into wider, slower arcs. // **Why it matters:** this head-to-tail coiling is the literal geometric heartbeat of $\zeta(s)$—its zeros occur when the entire infinite coil winds back to hit the origin!` | `You are now ready for the full two-plane view of the base zeta function. In **Level 18**, we connect the $s$-plane directly to the $w$-plane and verify the spiral against exact ground truth.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `1` | `$n^{-\sigma}$` | `Link length of the $n$-th arrow; shrinks rapidly when $\sigma > 1$.` |
| `1` | `$e^{-it\ln n}$` | `Clockwise compass heading of the $n$-th arrow; bends the chain into a spiral.` |
