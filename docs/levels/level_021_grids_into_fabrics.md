# Level 21 — Grids Into Fabrics

Edit this file and save—Vite hot-reloads Level 21 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 21 // GRIDS INTO FABRICS (w = z²)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · CONFORMAL MAP"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub warp r (0 → 1) and cell x₀"` |
| `z-grid-panel` | `panel` | `110, 170, 640, 740` | Left z-plane hosting a uniform orthogonal Cartesian grid |
| `z-cell` | `zone` | `390, 380, 180, 180` | Highlighted square cell in the `z`-plane |
| `map-bridge` | `flow` | `750, 500 -> 970, 500` | Brass transformation bridge `w = (1-r)z + r z²` |
| `w-fabric-panel` | `panel` | `970, 170, 840, 740` | Right `w`-plane hosting the warped conformal parabola fabric |
| `w-curves-h` | `flow` | `1010, 210, 760, 660` | Horizontal grid lines bent into Prussian Blue parabolas |
| `w-curves-v` | `flow` | `1010, 210, 760, 660` | Vertical grid lines bent into Forest Pine orthogonal parabolas |
| `w-cell` | `zone` | `1240, 380, 260, 260` | Highlighted image cell preserving all four `90°` corners |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@zside` | `z-grid-panel, z-cell` |
| `@wside` | `w-fabric-panel, w-curves-h, w-curves-v, w-cell` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Flat Square Grid` | `fit(@zside, pad=80)` | `@zside` | `map-bridge` | `@hud, @wside` | `grow(z-cell, left); flow(map-bridge, #B07D2B, 2)` |
| `2` | `2 · Bend Into Conformal Fabric` | `fit(w-fabric-panel, w-curves-h, w-curves-v, pad=75)` | `w-fabric-panel, w-curves-h, w-curves-v, map-bridge` | `@zside` | `@hud, w-cell` | `flow(map-bridge, #B07D2B, 2); trace(w-curves-h, #1D4E89); trace(w-curves-v, #2D6A4F)` |
| `3` | `3 · Every Square Stays Orthogonal` | `fit(@wside, pad=75)` | `@wside, map-bridge` | `@zside` | `@hud` | `grow(w-cell, left); pulse(w-cell)` |
| `4` | `4 · Explore Conformal Morph` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Start With a Rigid Square Grid` | `$z = x + iy$` | `INPUT MESH :: z = x + iy \in \mathbb{C}` | `In World 2, $\eta(s)$ sneaked past $\operatorname{Re}(s) = 1$, yet we still haven't answered Level 00's deepest riddle: why can a single analytic function wear two completely different formulas? // Begin by dropping a flat square grid into the $z$-plane.` | `Pass that flat grid across the brass bridge through $w = z^2$.` |
| `2` | `Bending Straight Lines Into Orthogonal Parabolas` | `$w = z^2$` | `CONFORMAL FABRIC :: w(x + iy) = (x^2 - y^2) + i(2xy)` | `Watch the horizontal blue lines and vertical green lines curve into two intersecting families of parabolas. // Even though every line is bent and stretched, **every blue curve still crosses every green curve at an exact** $90^\circ$ **angle**.` | `Zoom onto a single highlighted cell to see what happened to its four corners.` |
| `3` | `Curved Edges, Unbroken $90^\circ$ Corners` | `$\angle_{\text{in}} = \angle_{\text{out}} = 90^\circ$` | `ANGLE PRESERVATION :: \text{Analytic } f'(z) \neq 0 \implies \text{conformal}$` | `Look at the brass tile: its edges bowed outward and grew larger on the right, **yet all four corners remained crisp right angles**. // That rigidity is what makes analytic functions feel like woven silk rather than rubber.` | `Morph the grid smoothly from $z$ to $z^2$ yourself.` |
| `4` | `Interactive Conformal Weaver` | `$r \in [0, 1]$ \| $x_0 \in [-1, 1]$` | `HOMOTOPY :: w = (1 - r)z + r z^2` | `**Try this:** Slide **warp** $r$ from $0.00$ to $1.00$ to watch the flat grid weave into the $z^2$ fabric in real time, then slide **cell** $x_0$ toward $0$ to see the cell shrink near the origin.` | `Why do analytic maps refuse to shear corners? The secret is hidden in what happens when you ask for a derivative from **all** $360^\circ$ **directions at once** in **Level 22**.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$x^2 - y^2$` | `Real part of $z^2$: hyperbolas along which $\operatorname{Re}(w)$ is constant.` |
| `2` | `$2xy$` | `Imaginary part of $z^2$: orthogonal hyperbolas along which $\operatorname{Im}(w)$ is constant.` |
