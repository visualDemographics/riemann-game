# Level 22 — $360^\circ$ Slopes & Steady Flow

Edit this file and save—Vite hot-reloads Level 22 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 22 // 360° SLOPES & CAUCHY–RIEMANN"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · STEADY FLOW"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Sweep approach θ and shear p"` |
| `flow-panel` | `panel` | `55, 170, 550, 740` | Left `z`-plane showing `360°` approach ring & `u, v` contour maps around `z₀` |
| `probe-ring` | `node` | `182, 387, 296, 296` | Dashed circle of all possible approach directions `e^{iθ}` |
| `cart-steps` | `vector` | `330, 403, 132, 132` | Cartesian East (`Δx`) and North (`iΔy`) infinitesimal basis steps |
| `probe-ray` | `vector` | `330, 387, 148, 148` | Rotating polar approach vector `Δz = h e^{iθ}` |
| `grad-vectors` | `vector` | `290, 410, 210, 240` | Uphill gradient vectors `∇u` (Prussian Blue) and `∇v` (Forest Pine) with live angle arc |
| `l22-saddle-u` | `panel` | `635, 170, 450, 356` | Middle-top live 3D blue saddle `u = ½(x² - p y²)` that warps with shear `p` |
| `l22-saddle-v` | `panel` | `635, 544, 450, 366` | Middle-bottom live 3D green saddle `v = x y` with `z₀` pin |
| `saddle-grads` | `vector` | `780, 310, 200, 480` | 3D uphill gradient arrows `∇u` and `∇v` drawn directly along both 3D saddles |
| `slope-bridge` | `flow` | `1085, 500 -> 1155, 500` | Brass difference quotient bridge `Δf / Δz` |
| `deriv-panel` | `panel` | `1155, 170, 705, 740` | Right `w`-plane plotting the directional slope `Δf / Δz` |
| `deriv-locus` | `flow` | `1340, 390, 300, 300` | Locus traced by `Δf / Δz` across all `360°` directions + dashed red shear contrast circle |
| `deriv-vec` | `vector` | `1495, 390, 180, 180` | Live brass slope arrow `f'(z₀)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@approach` | `flow-panel, probe-ring, cart-steps, probe-ray` |
| `@saddles` | `l22-saddle-u, l22-saddle-v` |
| `@slopes` | `deriv-panel, deriv-locus, deriv-vec` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · 360° Ways to Approach z₀` | `fit(@approach, @saddles, pad=70)` | `@approach, @saddles` | `slope-bridge` | `@hud, grad-vectors, saddle-grads, @slopes` | `sweep(cart-steps, 1.0, 0.65, 0.0); spin(probe-ray, 360, 1.2, 0); sweep(probe-ring, 1.0, 0.65, 0.55); sweep(probe-ray, 1.0, 0.65, 0.55)` |
| `2` | `2 · Gradients ∇u ⊥ ∇v Lock Cauchy–Riemann` | `fit(flow-panel, probe-ring, cart-steps, grad-vectors, @saddles, saddle-grads, pad=70)` | `flow-panel, probe-ring, cart-steps, grad-vectors, @saddles, saddle-grads` | `slope-bridge` | `@hud, probe-ray, @slopes` | `sweep(cart-steps, 0.25, 1.0, 0.0); sweep(grad-vectors, 0.1, 1.0, 0.25); pulse(saddle-grads); flow(slope-bridge, #B07D2B, 2)` |
| `3` | `3 · All 360° Slopes Collapse to 1 Point` | `fit(@approach, grad-vectors, @saddles, saddle-grads, @slopes, slope-bridge, pad=60)` | `@approach, grad-vectors, @saddles, saddle-grads, @slopes, slope-bridge` | `cart-steps` | `@hud` | `spin(probe-ray, 360, 1.1, 0); pulse(deriv-vec)` |
| `4` | `4 · Explore Gradients & Shear` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Cartesian & Polar Views of One Tiny 2D Step` | `$\Delta z = \Delta x + i\Delta y = h e^{i\theta}$` | `TINY 2D STEP :: \begin{aligned} \Delta z &= \Delta x + i\Delta y = h e^{i\theta} \\ f'(z_0) &= \lim_{\Delta z \to 0}\frac{\Delta f}{\Delta z} \end{aligned}` | `In 1D calculus, a derivative only asks left and right to agree; in 2D, a tiny step $\Delta z$ can be written in **Cartesian** ($\Delta x + i\Delta y$) or **Polar** ($h e^{i\theta}$) form as you glide into $z_0$ from any compass angle $\theta$. // Because $f'(z_0)$ must be **one single complex number**, every single one of those $360^\circ$ approaches has to yield the exact same limit.` | `Test East ($\Delta x$) against North ($i\Delta y$)—and see where the uphill gradients $\nabla u$ and $\nabla v$ come from.` |
| `2` | `Cartesian East = North & Uphill Gradients` | `$u_x = v_y$ \| $v_x = -u_y$` | `CARTESIAN DERIVATION :: \begin{aligned} \underbrace{u_x + i v_x}_{\text{East }(\Delta x)} &= \underbrace{v_y - i u_y}_{\text{North }(i\Delta y)} \\ \iff \nabla u \perp \nabla v,&\quad \lvert \nabla u \rvert = \lvert \nabla v \rvert \end{aligned}` | `Split $f = u + iv$ into two height maps on the left: **blue** $u$-contours climbing from $u-$ to $u+$, and **green** $v$-contours climbing from $v-$ to $v+$. // $\nabla u$ and $\nabla v$ simply point **steepest uphill** across those contours; demanding the East slope ($\Delta z = \Delta x$) match the North slope ($\Delta z = i\Delta y$) locks $\nabla u \perp \nabla v$ with equal length.` | `Now switch to Polar form ($\Delta z = h e^{i\theta}$) to see why all $360^\circ$ slopes either form a red circle or collapse to one point.` |
| `3` | `Polar Circle Collapses to One Locked Point` | `$e^{-2i\theta}\text{ radius} = 0$` | `POLAR 360-DEGREE SLOPE :: \begin{aligned} \left.\frac{df}{dz}\right\vert_{\theta} &= \tfrac{1}{2}\bigl((u_x+v_y) + i(v_x-u_y)\bigr) \\ &\quad + \tfrac{1}{2}\bigl((u_x-v_y) + i(v_x+u_y)\bigr)e^{-2i\theta} \end{aligned}` | `Plug $\Delta z = h e^{i\theta}$ into $\Delta f/\Delta z$ and you get a stunning polar law: as $\theta$ sweeps $360^\circ$, the $e^{-2i\theta}$ term traces the **dashed red circle** on the right, putting East and North on opposite sides—meaning **no single derivative exists**! // Only when $u_x = v_y$ and $v_x = -u_y$ does that circle's radius drop to $0$, collapsing all $360^\circ$ onto **one** locked green point.` | `Slide **shear** $p$ yourself to watch East and North pull apart onto the red circle.` |
| `4` | `Interactive Cartesian & Polar Slope Lab` | `$\theta \in [0^\circ, 360^\circ]$ \| $p \in [0.4, 1.8]$` | `SHEAR TEST :: f(x+iy) = \tfrac{1}{2}(x^2 - p y^2) + i x y` | `**Try this:** First sweep **dir** $\theta$ at $p = 1.00$ to see the live brass arrow stay frozen at one locked point; then slide **shear** $p$ to $1.60$ and watch $\nabla u$ tilt out of $90^\circ$ while **East** and **North** split onto opposite sides of a red circle. // **Why it matters:** Cauchy–Riemann is the exact condition that kills the $e^{-2i\theta}$ circle so one complex derivative $f'(z_0)$ can exist.` | `When $\nabla u \perp \nabla v$ with equal length, multiplying by one complex number $f'(z_0)$ explains **everything** locally. In **Level 23**, we zoom in with a microscope to see that Amplitwist in action.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$u_x + i v_x$` | `Horizontal (East) derivative: approach $z_0$ along the real axis with $\Delta z = \Delta x$.` |
| `2` | `$v_y - i u_y$` | `Vertical (North) derivative: approach $z_0$ along the imaginary axis with $\Delta z = i\Delta y$, using $1/i = -i$.` |
| `3` | `$R\,e^{-2i\theta}$` | `The $360^\circ$ error circle with radius $R = \tfrac{1}{2}\lvert (u_x - v_y) + i(v_x + u_y) \rvert$: sweeps a red circle unless Cauchy–Riemann sets $R = 0$.` |
