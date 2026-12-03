# Level 22 — $360^\circ$ Slopes & Steady Flow

Edit this file and save—Vite hot-reloads Level 22 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 22 // 360° SLOPES & CAUCHY–RIEMANN"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · STEADY FLOW"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Sweep approach θ and shear p"` |
| `flow-panel` | `panel` | `110, 170, 660, 740` | Left `z`-plane showing `360°` approach ring around `z₀` |
| `probe-ring` | `node` | `265, 375, 330, 330` | Dashed Prussian Blue circle of all possible approach directions `e^{iθ}` |
| `probe-ray` | `vector` | `430, 375, 165, 165` | Rotating approach vector `Δz = h e^{iθ}` |
| `grad-vectors` | `vector` | `400, 410, 220, 260` | Gradient vectors `∇u` (Prussian Blue) and `∇v` (Forest Pine) with live angle arc |
| `slope-bridge` | `flow` | `770, 500 -> 1030, 500` | Brass difference quotient bridge `Δf / Δz` |
| `deriv-panel` | `panel` | `1030, 170, 760, 740` | Right `w`-plane plotting the directional slope `Δf / Δz` |
| `deriv-locus` | `flow` | `1240, 390, 300, 300` | Locus traced by `Δf / Δz` across all `360°` directions |
| `deriv-vec` | `vector` | `1390, 390, 190, 190` | Live brass slope arrow `f'(z₀)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@approach` | `flow-panel, probe-ring, probe-ray` |
| `@slopes` | `deriv-panel, deriv-locus, deriv-vec` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · 360° Ways to Approach z₀` | `fit(@approach, pad=80)` | `@approach` | `slope-bridge` | `@hud, grad-vectors, @slopes` | `spin(probe-ray, 360, 1.2, 0)` |
| `2` | `2 · Gradients ∇u ⊥ ∇v Lock Cauchy–Riemann` | `fit(@approach, grad-vectors, pad=80)` | `@approach, grad-vectors` | `slope-bridge` | `@hud, @slopes` | `sweep(grad-vectors, 0.1, 1.0); flow(slope-bridge, #B07D2B, 2)` |
| `3` | `3 · All 360° Slopes Collapse to 1 Point` | `fit(@approach, grad-vectors, @slopes, slope-bridge, pad=72)` | `@approach, grad-vectors, @slopes, slope-bridge` | `-` | `@hud` | `spin(probe-ray, 360, 1.1, 0); pulse(deriv-vec)` |
| `4` | `4 · Explore Gradients & Shear` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `In 2D, There Are $360^\circ$ Ways to Approach $z_0$` | `$\Delta z = h e^{i\theta}$` | `COMPLEX LIMIT :: f'(z_0) = \lim_{\Delta z \to 0} \frac{f(z_0 + \Delta z) - f(z_0)}{\Delta z}` | `On a 1D line you can only approach a point from the left or right. // In the complex plane, you can glide into $z_0$ along **every angle** $\theta$ **around a full** $360^\circ$ **compass**.` | `What geometric condition on the uphill slopes $\nabla u$ and $\nabla v$ forces all $360^\circ$ directions to agree?` |
| `2` | `Gradients Point Uphill Across the $u$ & $v$ Contours` | `$\nabla u \perp \nabla v$ \| $\lvert \nabla u \rvert = \lvert \nabla v \rvert$` | `CAUCHY-RIEMANN :: \nabla u = (u_x, u_y), \quad \nabla v = (-u_y, u_x)` | `In the $z$-plane, $f = u + iv$ paints two contour maps: **blue** $u$-contours and **green** $v$-contours. // **Blue** $\nabla u$ points steepest uphill perpendicular to the $u$-contours, and **green** $\nabla v$ points perpendicular to the $v$-contours—Cauchy–Riemann says they meet at $90.0^\circ$ with equal length!` | `See how stepping in direction $\hat{d}$ projects onto $(\nabla u, \nabla v)$ to lock all $360^\circ$ slopes.` |
| `3` | `Equal Perpendicular Gradients Cancel the Approach Angle` | `$\Delta f = (\nabla u \cdot \hat{d} + i\nabla v \cdot \hat{d})h$` | `DIRECTIONAL LOCK :: \frac{df}{dz}\Big\vert_{\theta} = \frac{(\nabla u \cdot \hat{d}) + i(\nabla v \cdot \hat{d})}{e^{i\theta}} = f'(z_0)` | `As the approach dot $\hat{d}$ orbits $z_0$, projecting onto a rigid $90^\circ$ equal-length frame $(\nabla u, \nabla v)$ rotates $\Delta f$ by the **exact same angle** $\theta$—so dividing by $e^{i\theta}$ cancels $\theta$ completely! // Tilt the blue $u$-contours ($p \neq 1$), and $\nabla u$ breaks out of $90^\circ$, smearing the slope into a red circle.` | `Drag **shear** $p$ yourself to watch the blue $u$-contours, $\nabla u$, and the red slope circle break together.` |
| `4` | `Interactive Gradient & Shear Lab` | `$\theta \in [0^\circ, 360^\circ]$ \| $p \in [0.4, 1.8]$` | `SHEAR TEST :: f(x+iy) = \tfrac{1}{2}(x^2 - p y^2) + i x y` | `**Try this:** Slide **shear** $p$ from $1.00$ up to $1.60$: watch $\nabla u$ stretch and tilt out of $90^\circ$ on the left at the exact same moment the locked green point explodes into a red circle on the right!` | `When $\nabla u \perp \nabla v$ with equal length, multiplying by one complex number $f'(z_0)$ explains **everything** locally. In **Level 23**, we zoom in with a microscope to see that Amplitwist in action.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$\nabla u \perp \nabla v$` | `Dot product $u_x v_x + u_y v_y = 0$: the uphill directions of $u$ and $v$ meet at $90^\circ$.` |
| `2` | `$\lvert \nabla u \rvert = \lvert \nabla v \rvert$` | `Both surfaces have the exact same steepness at $z_0$ (zero anisotropic shear).` |
