# Level 27 — Bowls vs. Saddles

Edit this file and save—Vite hot-reloads Level 27 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 27 // BOWLS VS. SADDLES (MAX MODULUS)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · BOUNDARY MAXIMUM"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub shift k and angle θ"` |
| `mod-disk` | `panel` | `60, 170, 520, 740` | Left 2D disk `|z| ≤ 1.35` hosting Cassini ovals of `|z² + k|` |
| `mod-contours` | `zone` | `120, 320, 400, 400` | Exact Brass Cassini level-set contours and green zeros inside the disk |
| `mod-ascent` | `vector` | `320, 320, 210, 210` | Vermilion steepest-ascent ray from center to rim |
| `mod-surface` | `panel` | `610, 170, 600, 740` | Center interactive 3D modulus surface `|z² + k|` showing zero bowls, central saddle, and rim peak |
| `mod-profile-panel` | `panel` | `1240, 170, 620, 740` | Right radial height profile `|f(r e^{iθ})|` |
| `mod-profile-curve` | `flow` | `1295, 300, 510, 480` | Prussian Blue height curve climbing toward the boundary |
| `mod-boundary-max` | `node` | `1295, 290, 510, 80` | Vermilion boundary peak marker on the right rim |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@mdisk` | `mod-disk, mod-contours, mod-ascent` |
| `@msurf` | `mod-surface` |
| `@mprof` | `mod-profile-panel, mod-profile-curve, mod-boundary-max` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · 3D Modulus Surface` | `fit(@mdisk, @msurf, pad=72)` | `mod-disk, mod-contours, @msurf` | `-` | `@hud, mod-ascent, @mprof` | `sweep(mod-contours, 0.2, 1.0)` |
| `2` | `2 · Climb Outward Along θ` | `fit(@mdisk, @msurf, pad=72)` | `@mdisk, @msurf` | `-` | `@hud, @mprof` | `sweep(mod-ascent, 0.05, 1.0); pulse(mod-ascent)` |
| `3` | `3 · Maximum Always Hits the Rim` | `fit(@msurf, @mprof, pad=70)` | `@msurf, @mprof` | `@mdisk` | `@hud` | `trace(mod-profile-curve, #1D4E89); pulse(mod-boundary-max)` |
| `4` | `4 · Explore Max Modulus` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Can $\lvert f(z) \rvert$ Ever Have an Interior Peak?` | `$\lvert f(z) \rvert = \sqrt{u^2 + v^2}$` | `MODULUS PRINCIPLE :: \max_{\lvert z \rvert \le R} \lvert f(z) \rvert = \max_{\lvert z \rvert = R} \lvert f(z) \rvert` | `Level 26 ruled out interior peaks for $u$ and $v$ separately. What about the combined modulus height $\lvert f(z) \rvert = \sqrt{u^2 + v^2}$? // Take $f(z) = z^2 + k$ on a closed disk: it can dip down into **bowls** (zeros) or **saddles**, yet can it ever bulge into an interior mountain peak?` | `Walk outward along a ray $\theta$ from the center to the disk rim.` |
| `2` | `Every Interior Value Is Averaged—Never a Peak` | `$\lvert f(z_0) \rvert \le \text{Avg}$` | `SUBHARMONIC BOUND :: \lvert f(z_0) \rvert \le \frac{1}{2\pi}\int_0^{2\pi} \lvert f(z_0 + r e^{i\phi}) \rvert\,d\phi` | `Because a non-constant analytic function maps every tiny disk around $z_0$ onto an open 2D patch around $f(z_0)$, you can never be trapped at a farthest point from the origin. // There is **always a neighboring point strictly farther from** $0$—so you can always take another step uphill!` | `Plot the radial height profile from $r = 0$ out to the boundary rim.` |
| `3` | `All Maxima Live on the Outer Rim` | `$\text{Zero interior peaks}$` | `RIGID BOUNDARY :: \lvert f(z) \rvert = 0 \text{ (bowl) or } \partial\Omega \text{ (peak)}` | `Look at the Prussian Blue height curve: it climbs straight to the vermilion rim marker without ever peaking in the middle! // Unless $f$ is constant, an analytic landscape **never** has an interior mountain peak—zeros form deep bowls down to $0$, while all maxima flee to the boundary.` | `Shift $k$ and sweep $\theta$ yourself to hunt for an interior peak.` |
| `4` | `Interactive Max Modulus Lab` | `$k \in [0, 1.4]$ \| $\theta \in [0^\circ, 360^\circ]$` | `TEST FUNCTION :: \lvert f(z) \rvert = \lvert z^2 + k \rvert` | `**Try this:** Set **shift** $k = 0.80$ and sweep **angle** $\theta$ from $0^\circ$ to $90^\circ$ (straight through the zero valley of $z^2 + k$) to watch the curve dip all the way to $0$ and rebound to peak on the outer rim. // **Notice:** this Maximum Modulus Principle is why bounding $\zeta(s)$ on the edges of the Critical Strip controls it everywhere inside.` | `What happens when a function doesn't dip to a **zero bowl**, but erupts to infinity like a **volcanic pole**? In **Level 28**, walking around a pole spins the output lighthouse by $-360^\circ$.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `1` | `$\lvert z \rvert \le R$` | `Closed disk interior plus boundary; interior points can only form zeros or saddles.` |
| `1` | `$\lvert z \rvert = R$` | `Outer boundary rim where the global maximum of $\lvert f(z) \rvert$ is forced to live.` |
