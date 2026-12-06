# Level 36 — The Valley & $\sqrt{\pi}$

Edit this file and save—Vite hot-reloads Level 36 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 36 // THE VALLEY & √π (Γ(½) = √π)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · HALF-FACTORIAL"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub s across the Γ(s) valley and inspect t = x²"` |
| `valley-sub-panel` | `panel` | `70, 170, 820, 740` | Left substitution bridge transforming `t^{-1/2} e^{-t} dt` into `2 e^{-x²} dx` |
| `valley-bridge` | `flow` | `130, 260, 700, 520` | Exact area equivalence between the singular Gamma spike and the Gaussian bell |
| `valley-curve-panel` | `panel` | `940, 170, 910, 740` | Right real `Γ(s)` curve on `(0, 4.5]` showing the famous minimum valley near `s ≈ 1.462` |
| `valley-probe` | `node` | `1020, 260, 750, 520` | Live probe dot on `Γ(s)` highlighting `Γ(½) = √π` and `(½)! = ½√π ≈ 0.886` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@vsub` | `valley-sub-panel, valley-bridge` |
| `@vcurve` | `valley-curve-panel, valley-probe` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Substitute t = x² at s = ½` | `fit(@vsub, pad=74)` | `@vsub` | `-` | `@hud, @vcurve` | `trace(valley-bridge, #1D4E89)` |
| `2` | `2 · Γ(½) = √π & (½)! = ½√π` | `fit(@vsub, @vcurve, pad=70)` | `@vsub, @vcurve` | `-` | `@hud` | `trace(valley-bridge, #2D6A4F); pulse(valley-probe)` |
| `3` | `3 · The Smooth Valley Between 1 and 2` | `fit(@vcurve, pad=74)` | `@vcurve` | `@vsub` | `@hud` | `pulse(valley-probe)` |
| `4` | `4 · Explore the Gamma Valley` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `A One-Line Substitution Melts the Spike Into the Bell` | `$t = x^2,\; dt = 2x\,dx$` | `CHANGE OF VARIABLE :: \Gamma\!\left(\frac{1}{2}\right) = \int_{0}^{\infty} t^{-1/2}e^{-t}\,dt = 2\int_{0}^{\infty} e^{-x^2}\,dx` | `Plug $s = \tfrac{1}{2}$ into Euler's integral: the integrand $t^{-1/2}e^{-t}$ shoots vertically up at $t = 0$. // Set $t = x^2$ so $t^{-1/2} = 1/x$ and $dt = 2x\,dx$: the $x$ in the numerator **cancels the singularity completely**, leaving $2\int_0^\infty e^{-x^2}\,dx = \int_{-\infty}^\infty e^{-x^2}\,dx$!` | `Plug in Level 33's 3D Gaussian dome value $\sqrt{\pi}$.` |
| `2` | `Why $(\tfrac{1}{2})!$ Involves $\sqrt{\pi}$` | `$\Gamma(\tfrac{1}{2}) = \sqrt{\pi}$ \| $(\tfrac{1}{2})! = \frac{\sqrt{\pi}}{2}$` | `HALF-FACTORIAL :: \Gamma\!\left(\frac{1}{2}\right) = \sqrt{\pi}, \qquad \left(\frac{1}{2}\right)! = \Gamma\!\left(\frac{3}{2}\right) = \frac{\sqrt{\pi}}{2} \approx 0.8862` | `By Level 33's 3D polar dome proof, that exact Gaussian integral equals $\sqrt{\pi} \approx 1.77245$! // Applying Level 35's staircase law once more immediately unlocks the famous half-factorial value: $(\tfrac{1}{2})! = \Gamma(\tfrac{3}{2}) = \tfrac{1}{2}\Gamma(\tfrac{1}{2}) = \tfrac{\sqrt{\pi}}{2} \approx 0.8862$—sitting strictly *below* $1$ inside the valley!` | `Inspect the smooth convex valley between $s = 1$ and $s = 2$.` |
| `3` | `Between $0! = 1$ and $1! = 1$, $\Gamma(s)$ Dips Into a Valley` | `$\min \Gamma \approx 0.8856 \text{ at } s \approx 1.462$` | `CONVEX VALLEY :: \Gamma(1) = \Gamma(2) = 1, \qquad \Gamma(1.4616) \approx 0.8856` | `Because both $\Gamma(1) = 1$ and $\Gamma(2) = 1$, a smooth convex curve passing through both heights must dip into a gentle valley right around $s \approx 1.4616$. // Meanwhile as $s \to 0^+$, $\Gamma(s) = \Gamma(s+1)/s \sim 1/s$ climbs straight up a vertical wall toward $+\infty$.` | `Scrub $s$ across $(0.15, 4.2]$ to explore the valley and half-integers live.` |
| `4` | `Interactive Gamma Valley & Substitution Lab` | `$s \in [0.15, 4.2]$` | `EXACT ANCHOR :: \Gamma\!\left(n + \frac{1}{2}\right) = \frac{(2n)!}{4^n\,n!}\sqrt{\pi}` | `**Try this:** Slide $s$ to $0.50$ to land on $\Gamma(\tfrac{1}{2}) = \sqrt{\pi} \approx 1.772$, then slide to $1.50$ to sit right near the bottom of the valley at $(\tfrac{1}{2})! \approx 0.886$. // **Notice:** as $s$ approaches $0$, $\Gamma(s)$ explodes like $1/s$—a clue that a **simple pole** is waiting at $s = 0$!` | `Euler's integral stops at the wall $\operatorname{Re}(s) = 0$. In **Level 37**, we march **backwards** past $s = 0$ and uncover an infinite **pole fence**!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `1` | `$t^{-1/2}\,dt = 2\,dx$` | `Jacobian of $t = x^2$ cancels the $t = 0$ spike into a smooth Gaussian bell.` |
| `2` | `$\frac{\sqrt{\pi}}{2}$` | `Exact height of $\Gamma(3/2) = (1/2)!$, dipping below $1$ inside the valley.` |
