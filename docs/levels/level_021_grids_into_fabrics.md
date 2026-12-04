# Level 21 — Grids Into Fabrics

Edit this file and save—Vite hot-reloads Level 21 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 21 // GRIDS INTO FABRICS (w = z²)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · CONFORMAL MAP"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub warp r (0 → 1), cell x₀, and shear ghost s"` |
| `z-grid-panel` | `panel` | `60, 170, 500, 740` | Left z-plane hosting blue horizontal and green vertical Cartesian grid lines + `+1`, `+i` pins |
| `z-cell` | `zone` | `260, 380, 160, 160` | Highlighted square cell in the `z`-plane with `z₀` corner marker |
| `map-bridge` | `flow` | `560, 500 -> 630, 500` | Brass transformation bridge `w = z²` |
| `w-fabric-panel` | `panel` | `630, 170, 600, 740` | Middle `w`-plane hosting the warped conformal parabola fabric + `+1 ↦ +1`, `+i ↦ -1` pins |
| `w-curves-h` | `flow` | `650, 230, 560, 580` | Horizontal grid lines bent into Prussian Blue parabolas |
| `w-curves-v` | `flow` | `650, 230, 560, 580` | Vertical grid lines bent into Forest Pine orthogonal parabolas |
| `w-cell` | `zone` | `840, 380, 220, 220` | Highlighted conformal cell with explicit blue/green tangent rays & `90.0°` corner box |
| `shear-ghost` | `zone` | `840, 380, 220, 220` | Dashed Vermilion non-conformal sheared comparison cell breaking `90°` |
| `saddle-u-panel` | `panel` | `1275, 170, 585, 356` | Top-right 3D isometric real saddle `u(x,y) = x² - y²` with projected floor hyperbola contours |
| `saddle-v-panel` | `panel` | `1275, 544, 585, 366` | Bottom-right 3D isometric imaginary saddle `v(x,y) = 2xy` with projected floor hyperbola contours |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@zside` | `z-grid-panel, z-cell` |
| `@wside` | `w-fabric-panel, w-curves-h, w-curves-v, w-cell, shear-ghost` |
| `@saddles` | `saddle-u-panel, saddle-v-panel` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Color-Matched Grid & Landmarks` | `fit(@zside, pad=75)` | `@zside` | `map-bridge` | `@hud, @wside, @saddles` | `grow(z-cell, left); flow(map-bridge, #B07D2B, 2)` |
| `2` | `2 · 2D→2D Fabric & Polar r² e^(i2φ)` | `fit(w-fabric-panel, w-curves-h, w-curves-v, pad=75)` | `w-fabric-panel, w-curves-h, w-curves-v, map-bridge` | `@zside` | `@hud, w-cell, shear-ghost, @saddles` | `flow(map-bridge, #B07D2B, 2); trace(w-curves-h, #1D4E89); trace(w-curves-v, #2D6A4F)` |
| `3` | `3 · Two 3D Height Saddles (u & v)` | `fit(@saddles, pad=65)` | `@saddles` | `@zside, w-fabric-panel, w-curves-h, w-curves-v, map-bridge` | `@hud, w-cell, shear-ghost` | `sweep(saddle-u-panel, 0.15, 1.0); sweep(saddle-v-panel, 0.15, 1.0)` |
| `4` | `4 · Locked 90.0° Corner vs. Shear` | `fit(@wside, pad=75)` | `@wside, map-bridge` | `@zside, @saddles` | `@hud` | `grow(w-cell, left); pulse(w-cell, shear-ghost)` |
| `5` | `5 · Explore 2D Fabric & 3D Saddles` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Color-Code the $z$-Plane Grid & Landmarks` | `$z = x + iy = r e^{i\phi}$` | `INPUT MESH :: z = x + iy = r e^{i\phi} \in \mathbb{C}` | `In World 2, $\eta(s)$ sneaked past $\operatorname{Re}(s) = 1$, yet we still haven't answered Level 00's deepest riddle: why can a single analytic function wear two completely different formulas? // Paint horizontal lines **Prussian Blue**, vertical lines **Forest Pine**, and pin three landmarks: $+1$, $+i$, and the cell corner $z_0$.` | `Pass that color-coded grid across the brass bridge through $w = z^2$.` |
| `2` | `2D→2D Conformal Fabric: Square $r$, Double $\phi$` | `$w = z^2 = r^2 e^{i 2\phi}$` | `CONFORMAL FABRIC :: w = z^2 = (x^2 - y^2) + i(2xy) = r^2 e^{i 2\phi}` | `In polar form, $z^2 = r^2 e^{i 2\phi}$ **squares every distance** and **doubles every angle**—so $+1$ stays at $+1$, while $+i$ swings $90^\circ$ over to $-1$ ($i^2 = -1$)! // That folding bends the blue and green grid lines into two intersecting families of parabolas that still cross everywhere at an exact $90^\circ$ angle.` | `Because $w = z^2$ is a 2D-to-2D map, what do its real height $u$ and imaginary height $v$ look like in 3D?` |
| `3` | `Two 3D Saddles—Not a Gaussian Hill!` | `$u = x^2 - y^2$ \| $v = 2xy$` | `TWO 3D HEIGHT MAPS :: \begin{aligned} u(x,y) &= x^2 - y^2 \quad (\text{blue saddle}) \\ v(x,y) &= 2xy \qquad\quad (\text{green saddle}) \end{aligned}` | `Unlike a 2D Gaussian (one hill with circular contours), a 2D-to-2D map has **two separate 3D height surfaces**—and for $z^2$, both are **Pringle saddles**: blue $u = x^2 - y^2$ rises East/West and dips North/South, while green $v = 2xy$ is the exact same saddle rotated $45^\circ$. // Look at the dashed **floor shadows** underneath each 3D surface: those projected hyperbolas are the exact contour maps we will climb in **Level 22**!` | `Now compare the conformal $90.0^\circ$ corner on the middle fabric against an ordinary sheared warp.` |
| `4` | `Conformal $90.0^\circ$ Tangent Lock vs. Broken Shear` | `$\angle_{\text{conf}} = 90.0^\circ$ \| $\angle_{\text{shear}} \neq 90^\circ$` | `ANGLE PRESERVATION :: \text{Analytic } f'(z) \neq 0 \implies \text{conformal}` | `Even though the brass tile's edges bowed outward, the blue and green tangent rays at $w_0$ still form a crisp $90.0^\circ$ **square corner**. // Contrast that with the **dashed vermilion sheared ghost**—an ordinary non-analytic deformation tears corners out of $90^\circ$ immediately, revealing how special analytic rigidity really is.` | `Morph the 2D fabric and both 3D saddles live together from $z$ to $z^2$.` |
| `5` | `Interactive 2D Fabric & 3D Saddle Lab` | `$r \in [0, 1]$ \| $x_0 \in [-1, 1]$ \| $s \in [0, 0.8]$` | `HOMOTOPY :: w = (1 - r)z + r z^2` | `**Try this:** Slide **warp** $r$ from $0.00 \to 1.00$ to watch the flat ramps on the right bend into the two 3D Pringle saddles while the middle grid weaves into parabolas; then move **cell** $x_0$ to watch the golden pin climb both saddles at once. // **Why it matters:** seeing the 3D saddles and their hyperbola floor shadows makes **Level 22**'s contour gradients $\nabla u$ and $\nabla v$ completely transparent.` | `Now that you have seen both 3D saddles of $z^2$ and their hyperbola floor contours, step into **Level 22** to watch their uphill gradients $\nabla u$ and $\nabla v$ lock all $360^\circ$ slopes into one single derivative.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$r^2 e^{i 2\phi}$` | `Polar action of $z^2$: squares distance $r \mapsto r^2$ and doubles compass angle $\phi \mapsto 2\phi$.` |
| `3` | `$u = x^2 - y^2$` | `3D blue Pringle saddle: curves up along East/West ($x$) and down along North/South ($y$).` |
| `3` | `$v = 2xy$` | `3D green Pringle saddle: identical saddle rotated $45^\circ$, rising in quadrants I & III.` |
