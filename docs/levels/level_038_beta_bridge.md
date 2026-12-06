# Level 38 — The Beta Bridge $B(a, b)$

Edit this file and save—Vite hot-reloads Level 38 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 38 // THE BETA BRIDGE B(a, b)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · BETA FUNCTION"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub a and b to inspect B(a,b) = Γ(a)Γ(b)/Γ(a+b)"` |
| `beta-1d-panel` | `panel` | `60, 170, 520, 740` | Left 1D Beta density curve `x^{a-1}(1-x)^{b-1}` on `[0, 1]` |
| `beta-1d-curve` | `flow` | `95, 250, 450, 560` | Prussian Blue Beta arch whose enclosed area is exact `B(a, b)` |
| `beta-surface` | `panel` | `610, 170, 600, 740` | Center interactive 3D product surface `u^{a-1} v^{b-1} e^{-(u+v)}` sliced by `u + v = t` |
| `beta-ratio-panel` | `panel` | `1240, 170, 620, 740` | Right exact numerical parity check `B(a, b) = Γ(a)Γ(b) / Γ(a+b)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@b1d` | `beta-1d-panel, beta-1d-curve` |
| `@bsurf` | `beta-surface` |
| `@bratio` | `beta-ratio-panel` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Continuous Cousin of C(n,k)` | `fit(@b1d, pad=76)` | `@b1d` | `-` | `@hud, @bsurf, @bratio` | `trace(beta-1d-curve, #1D4E89)` |
| `2` | `2 · Multiply Γ(a) × Γ(b) Into 3D` | `fit(@b1d, @bsurf, pad=72)` | `@b1d, @bsurf` | `-` | `@hud, @bratio` | `pulse(beta-surface)` |
| `3` | `3 · Diagonal Slices Factor Into B(a,b)Γ(a+b)` | `fit(@bsurf, @bratio, pad=72)` | `@bsurf, @bratio` | `@b1d` | `@hud` | `pulse(beta-ratio-panel)` |
| `4` | `4 · Explore the Beta Bridge` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `The Continuous Cousin of $\binom{n}{k}^{-1}$` | `$B(a, b) = \int_0^1 x^{a-1}(1-x)^{b-1}\,dx$` | `BETA INTEGRAL :: B(a, b) = \int_{0}^{1} x^{a-1}(1-x)^{b-1}\,dx` | `Remember Level 31's binomial probabilities $p^k(1-p)^{n-k}$? Integrating that exact shape over all $x \in [0, 1]$ defines **Euler's Beta function** $B(a, b)$. // Just as $\Gamma(n) = (n-1)!$ smoothed out factorials, $B(a, b)$ smoothly interpolates inverse binomial coefficients across all positive real $a$ and $b$!` | `Watch how multiplying $\Gamma(a)$ and $\Gamma(b)$ in 3D builds $B(a, b)$ automatically.` |
| `2` | `A 2D Product Trick (Echoing Level 33!)` | `$\Gamma(a)\Gamma(b) = \iint u^{a-1}v^{b-1}e^{-(u+v)}\,du\,dv$` | `PRODUCT VOLUME :: \Gamma(a)\Gamma(b) = \int_{0}^{\infty}\!\int_{0}^{\infty} u^{a-1}v^{b-1}e^{-(u+v)}\,du\,dv` | `Just like Level 33 multiplied two Gaussian bells to build a 3D dome, multiply $\Gamma(a)$ and $\Gamma(b)$ over the first quadrant $(u, v) > 0$. // Orbit the center 3D hill: notice that the exponential damper $e^{-(u+v)}$ depends **only on the diagonal sum** $t = u + v$!` | `Slice that 3D hill along diagonal lines $u + v = t$ to separate the two integrals.` |
| `3` | `Diagonal Coordinates Factor Out $\Gamma(a+b)$` | `$u = tx,\; v = t(1-x)$` | `BETA–GAMMA IDENTITY :: B(a, b) = \frac{\Gamma(a)\,\Gamma(b)}{\Gamma(a + b)}` | `Along every diagonal slice $u + v = t$, change variables to $u = tx$ and $v = t(1-x)$ with Jacobian area element $du\,dv = t\,dt\,dx$. // Instantly the 3D quadrant volume splits cleanly into the product $\left(\int_0^\infty t^{a+b-1}e^{-t}\,dt\right)\left(\int_0^1 x^{a-1}(1-x)^{b-1}\,dx\right) = \Gamma(a+b)\,B(a,b)$—proving $B(a,b) = \frac{\Gamma(a)\Gamma(b)}{\Gamma(a+b)}$!` | `Scrub $a$ and $b$ yourself and orbit the 3D diagonal slices live.` |
| `4` | `Interactive Beta Bridge & 3D Volume Lab` | `$a \in [0.5, 4.0]$ \| $b \in [0.5, 4.0]$` | `EXACT PARITY :: \int_{0}^{1} x^{a-1}(1-x)^{b-1}\,dx \equiv \frac{\Gamma(a)\Gamma(b)}{\Gamma(a+b)}` | `**Try this:** Set $a = 0.50$ and $b = 0.50$: the 1D Beta arch turns into a U-shaped canyon $\int_0^1 \frac{dx}{\sqrt{x(1-x)}} = \pi$, immediately verifying $\Gamma(\tfrac{1}{2})^2 / \Gamma(1) = \pi$! // Then try $a = 2.5, b = 1.5$ to watch the peak tilt asymmetrically while the ratio stays locked.` | `Now watch what happens when we set $a = s$ and $b = 1 - s$ so $a + b = 1$: in **Level 39**, $B(s, 1-s)$ unlocks **Euler's Reflection Formula**!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$\Gamma(a)\,\Gamma(b)$` | `Total 3D volume under $u^{a-1}v^{b-1}e^{-(u+v)}$ over the first quadrant.` |
| `3` | `$\Gamma(a + b)$` | `Radial scale integral $\int_0^\infty t^{a+b-1}e^{-t}\,dt$ along diagonal slices $u + v = t$.` |
