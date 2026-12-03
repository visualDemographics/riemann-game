# Level 26 — No Mountain Peaks

Edit this file and save—Vite hot-reloads Level 26 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 26 // NO MOUNTAIN PEAKS (∇²u = 0)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · HARMONIC AVERAGE"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Move center x₀ and ring r"` |
| `harm-map` | `panel` | `110, 170, 660, 740` | Left saddle contour map of harmonic function `u(x,y) = x² - y²` |
| `harm-ring` | `zone` | `290, 380, 260, 260` | Brass sampling ring `z₀ + r e^{iφ}` |
| `harm-center` | `node` | `400, 490, 60, 60` | Center probe dot `z₀` |
| `avg-panel` | `panel` | `1010, 170, 780, 740` | Right plot of ring height `u(z₀ + r e^{iφ})` vs. angle `φ` |
| `avg-wave` | `flow` | `1090, 340, 620, 400` | Prussian Blue oscillation of `u` around the circle |
| `avg-mean-line` | `node` | `1090, 520, 620, 40` | Dashed Brass horizontal mean line equal to `u(z₀)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@hleft` | `harm-map, harm-ring, harm-center` |
| `@hright` | `avg-panel, avg-wave, avg-mean-line` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Saddle Membrane ∇²u = 0` | `fit(@hleft, pad=80)` | `@hleft` | `-` | `@hud, @hright` | `sweep(harm-ring, 0.25, 1.0); pulse(harm-center)` |
| `2` | `2 · Sample Values Around the Ring` | `fit(@hright, pad=76)` | `@hright` | `@hleft` | `@hud` | `trace(avg-wave, #1D4E89)` |
| `3` | `3 · Ring Average = Exact Center` | `fit(@hleft, @hright, pad=72)` | `@hleft, @hright` | `-` | `@hud` | `trace(avg-wave, #1D4E89); pulse(avg-mean-line)` |
| `4` | `4 · Explore Harmonic Averaging` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `An Equilibrium Membrane Cannot Pinch Into a Peak` | `$\nabla^2 u = 0$` | `LAPLACE EQUATION :: u_{xx} + u_{yy} = \frac{\partial^2 u}{\partial x^2} + \frac{\partial^2 u}{\partial y^2} = 0` | `Differentiate Cauchy–Riemann once more ($u_{xx} = v_{yx} = -u_{yy}$), and both $u$ and $v$ obey Laplace's equation $\nabla^2 u = 0$. // Physically, $u(x,y)$ behaves like a taut soap film stretched over a wire frame: **every interior point is a pure saddle, never a peak or pit**.` | `Draw a brass ring around $z_0$ and measure the heights all around its rim.` |
| `2` | `Some Rim Points Rise Above $u(z_0)$, Others Dip Below` | `$u(z_0 + r e^{i\phi})$` | `RING SAMPLES :: u(x, y) = \operatorname{Re}(z^2) = x^2 - y^2` | `Look at the Prussian Blue wave: as you walk around the brass ring, $u$ rises above the center value in two directions and dips below it by the exact same amount in the perpendicular directions.` | `Compare the wave's average height to the center value $u(z_0)$.` |
| `3` | `The Mean-Value Law Forbids Interior Peaks` | `$\text{Avg} = u(z_0)$` | `MEAN VALUE PROPERTY :: u(z_0) = \frac{1}{2\pi}\int_0^{2\pi} u(z_0 + r e^{i\phi})\,d\phi` | `Because the average on every circle equals $u(z_0)$ **exactly**, $u(z_0)$ can never be strictly higher than all of its neighbors. // If you want the highest point, you are forced to keep climbing until you hit the boundary!` | `Slide the center $x_0$ and radius $r$ yourself to test the Mean-Value Law.` |
| `4` | `Interactive Harmonic Averager` | `$x_0 \in [-1, 1]$ \| $r \in [0.2, 0.95]$` | `NO PEAKS :: \nabla^2 u = 0 \implies \text{every local extremum sits on }\partial\Omega` | `**Try this:** Drag **ring** $r$ from $0.20$ out to $0.95$: the blue oscillation grows tall, yet the dashed brass mean line **locks onto** $u(z_0)$ without drifting a single pixel.` | `If the real part $u$ has no interior peaks, what about the height $\lvert f(z) \rvert$ of the whole complex function? In **Level 27**, we check Bowls vs. Saddles.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$u(z_0)$` | `Height at the exact center of the sampling disk.` |
| `3` | `$\frac{1}{2\pi}\int_0^{2\pi} u\,d\phi$` | `Uniform average around the circle of radius $r$, always equal to $u(z_0)$.` |
