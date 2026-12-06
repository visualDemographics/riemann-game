# Level 26 — No Mountain Peaks

Edit this file and save—Vite hot-reloads Level 26 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 26 // NO MOUNTAIN PEAKS (∇²u = 0)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · HARMONIC AVERAGE"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Move center x₀ and ring r"` |
| `harm-map` | `panel` | `60, 170, 520, 740` | Left 2D saddle contour map of harmonic function `u(x,y) = x² - y²` |
| `harm-ring` | `zone` | `200, 380, 240, 240` | Brass sampling ring `z₀ + r e^{iφ}` on 2D map |
| `harm-center` | `node` | `290, 490, 60, 60` | Center probe dot `z₀` on 2D map |
| `harm-saddle` | `panel` | `610, 170, 600, 740` | Center interactive 3D saddle surface `u = x² - y²` with lifted ring and mean plane |
| `avg-panel` | `panel` | `1240, 170, 620, 740` | Right plot of ring height `u(z₀ + r e^{iφ})` vs. angle `φ` |
| `avg-wave` | `flow` | `1295, 340, 510, 400` | Prussian Blue oscillation of `u` around the circle |
| `avg-mean-line` | `node` | `1295, 520, 510, 40` | Dashed Brass horizontal mean line equal to `u(z₀)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@hleft` | `harm-map, harm-ring, harm-center` |
| `@hsaddle` | `harm-saddle` |
| `@hright` | `avg-panel, avg-wave, avg-mean-line` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · 3D Saddle Membrane ∇²u = 0` | `fit(@hleft, @hsaddle, pad=72)` | `@hleft, @hsaddle` | `-` | `@hud, @hright` | `sweep(harm-ring, 0.25, 1.0); pulse(harm-center)` |
| `2` | `2 · Sample Values Around the Ring` | `fit(@hsaddle, @hright, pad=72)` | `@hsaddle, @hright` | `@hleft` | `@hud` | `trace(avg-wave, #1D4E89)` |
| `3` | `3 · Ring Average = Exact Center` | `fit(@hleft, @hsaddle, @hright, pad=66)` | `@hleft, @hsaddle, @hright` | `-` | `@hud` | `trace(avg-wave, #1D4E89); pulse(avg-mean-line)` |
| `4` | `4 · Explore Harmonic Averaging` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `An Equilibrium Membrane Cannot Pinch Into a Peak` | `$\nabla^2 u = 0$` | `LAPLACE EQUATION :: u_{xx} + u_{yy} = \frac{\partial^2 u}{\partial x^2} + \frac{\partial^2 u}{\partial y^2} = 0` | `Differentiate Cauchy–Riemann once more ($u_{xx} = v_{yx} = -u_{yy}$), and both $u$ and $v$ automatically obey Laplace's equation $\nabla^2 u = 0$. // Physically, $u(x,y)$ behaves like a taut soap film stretched over a wire frame: **every interior point is a balanced saddle, never a peak or pit**.` | `Draw a brass ring around $z_0$ and measure the heights all around its rim.` |
| `2` | `Some Rim Points Rise Above $u(z_0)$, Others Dip Below` | `$u(z_0 + r e^{i\phi})$` | `RING SAMPLES :: u(x, y) = \operatorname{Re}(z^2) = x^2 - y^2` | `Walk around the brass sampling ring and trace the height $u(z_0 + r e^{i\phi})$ on the right. // Because $\nabla^2 u = 0$ forbids curvature from bending downward in every direction at once, $u$ rises above the center along two compass directions and dips below by the exact same amount along the perpendicular directions.` | `Compare the wave's average height to the center value $u(z_0)$.` |
| `3` | `The Mean-Value Law Forbids Interior Peaks` | `$\text{Avg} = u(z_0)$` | `MEAN VALUE PROPERTY :: u(z_0) = \frac{1}{2\pi}\int_0^{2\pi} u(z_0 + r e^{i\phi})\,d\phi` | `Because the average around every circle equals $u(z_0)$ **exactly**, no interior point can ever stand strictly higher than all of its neighbors. // If you want to climb higher on a harmonic landscape, there is always an uphill escape route carrying you all the way to the boundary!` | `Slide the center $x_0$ and radius $r$ yourself to test the Mean-Value Law.` |
| `4` | `Interactive Harmonic Averager` | `$x_0 \in [-1, 1]$ \| $r \in [0.2, 0.95]$` | `NO PEAKS :: \nabla^2 u = 0 \implies \text{every local extremum sits on }\partial\Omega` | `**Try this:** Drag **ring** $r$ from $0.20$ out to $0.95$ and slide **center** $x_0$ across the saddle: the blue oscillation grows tall, yet the dashed brass mean line **locks onto** $u(z_0)$ without drifting a single pixel. // **Why it matters:** this averaging rigidity is the physical heart of why analytic functions cannot be bent locally without changing everything.` | `If the real part $u$ has no interior peaks, what about the height $\lvert f(z) \rvert$ of the whole complex function? In **Level 27**, we check Bowls vs. Saddles.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$u(z_0)$` | `Height at the exact center of the sampling disk.` |
| `3` | `$\frac{1}{2\pi}\int_0^{2\pi} u\,d\phi$` | `Uniform average around the circle of radius $r$, always equal to $u(z_0)$.` |
