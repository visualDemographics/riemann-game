# Level 03 — 2D Coordinates ($z = x + iy$)

Edit this file and save—Vite hot-reloads Level 03 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 03 // 2D COORDINATES (z = x + iy)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · CARTESIAN"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub Re(z) and Im(z) to steer z = x + iy"` |
| `complex-grid` | `axis` | `320, 170, 1280, 740` | Orthogonal 2D complex plane grid with Real and Imaginary axes |
| `step-east` | `vector` | `960, 510, 280, 60` | Prussian Blue horizontal step `x = Re(z)` along the real axis |
| `step-north` | `vector` | `1210, 320, 60, 220` | Forest Pine vertical step `iy = i Im(z)` rising from `(x, 0)` |
| `result-z` | `vector` | `960, 320, 280, 220` | Burnished Brass diagonal vector `z = x + iy` from origin to tip |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@legs` | `step-east, step-north` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Walk East by x` | `fit(complex-grid, step-east, pad=80)` | `complex-grid, step-east` | `-` | `@hud, step-north, result-z` | `pulse(step-east)` |
| `2` | `2 · Walk North by iy` | `fit(step-east, step-north, pad=90)` | `@legs` | `complex-grid` | `@hud, result-z` | `pulse(step-north)` |
| `3` | `3 · Diagonal Address z` | `fit(complex-grid, @legs, result-z, pad=76)` | `complex-grid, @legs, result-z` | `-` | `@hud` | `trace(result-z, #B07D2B)` |
| `4` | `4 · Explore 2D Plane` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Walk East or West Along the Real Street` | `$x = \operatorname{Re}(z)$` | `HORIZONTAL STEP :: \operatorname{Re}(z) = x` | `Think of the complex plane as a crisp city map centered at zero. To reach any address in the plane, start by walking $x$ blocks along the real East-West avenue. // Later, in $\zeta(\sigma + it)$, this exact horizontal coordinate will become $\sigma$, the dial that controls whether infinite sums converge or blow up.` | `Now turn $90^\circ$ at the corner and walk along the imaginary avenue.` |
| `2` | `Turn $90^\circ$ and Walk North or South` | `$y = \operatorname{Im}(z)$ \| $iy \perp x$` | `VERTICAL STEP :: i\,\operatorname{Im}(z) = iy` | `From the tip of $x$, make a crisp $90^\circ$ turn and walk $y$ blocks North (or South if $y < 0$) along the imaginary avenue. // Because the two streets are strictly perpendicular, walking North never alters how far East you are—the real and imaginary parts carry completely independent information.` | `Now draw the single crow-flies arrow straight from zero to your destination.` |
| `3` | `Two Steps Collapse Into One Number $z$` | `$z = x + iy$ \| $\mathbb{C} \cong \mathbb{R}^2$` | `CARTESIAN ADDRESS :: z = x + iy` | `The brass diagonal arrow from the origin straight to $(x, y)$ is a single complex number $z = x + iy$. // What used to look like a pair of separate coordinates now behaves like one unified number you can add, multiply, divide, and feed straight into $\zeta(s)$.` | `Steer $x$ and $y$ live to visit all four quadrants.` |
| `4` | `Interactive Coordinate Explorer` | `$x \in [-2, 2]$ \| $y \in [-2, 2]$` | `COMPLEX PLANE :: \mathbb{C} = \{x + iy : x, y \in \mathbb{R}\}` | `**Try this:** Set $x = 0$ and slide $y$ up and down to see a purely imaginary number riding the vertical axis; then flip $x$ negative to cross into the western quadrants. // **Notice:** the horizontal shadow and vertical leg always stay locked at $90^\circ$, forming a right triangle whose hypotenuse is $\lvert z \rvert$.` | `City blocks $(x, y)$ make walking easy, but they hide how numbers *spin*. In **Level 04**, we switch from city streets to an air-traffic radar screen.` |
