# Level 33 — The 2D Polar Trick ($\sqrt{\pi}$)

Edit this file and save—Vite hot-reloads Level 33 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 33 // THE 2D POLAR TRICK (√π)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · GAUSSIAN INTEGRAL"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub radius R and orbit the 3D Gaussian dome"` |
| `polar-slice-panel` | `panel` | `60, 170, 520, 740` | Left 1D Gaussian slice `e^{-x²}` showing area `I` |
| `polar-dome` | `panel` | `610, 170, 600, 740` | Center interactive 3D Gaussian dome `e^{-(x²+y²)}` with cylindrical shell at radius `R` |
| `polar-shell-panel` | `panel` | `1240, 170, 620, 740` | Right polar shell curve `2π r e^{-r²}` whose exact integral is `π(1 - e^{-R²})` |
| `polar-shell-curve` | `flow` | `1295, 290, 510, 490` | Forest Pine polar integrand `2π r e^{-r²}` accumulating volume `I² → π` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@p1d` | `polar-slice-panel` |
| `@pdome` | `polar-dome` |
| `@pshell` | `polar-shell-panel, polar-shell-curve` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Square the Integral Into 3D` | `fit(@p1d, @pdome, pad=72)` | `@p1d, @pdome` | `-` | `@hud, @pshell` | `pulse(polar-slice-panel)` |
| `2` | `2 · Slice the Dome Into Polar Rings` | `fit(@pdome, @pshell, pad=72)` | `@pdome, @pshell` | `@p1d` | `@hud` | `trace(polar-shell-curve, #2D6A4F)` |
| `3` | `3 · Volume = π, So 1D Area = √π` | `fit(@p1d, @pdome, @pshell, pad=66)` | `@p1d, @pdome, @pshell` | `-` | `@hud` | `trace(polar-shell-curve, #2D6A4F); pulse(polar-dome)` |
| `4` | `4 · Explore 3D Gaussian Dome` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Multiply Two Copies to Build a 3D Dome` | `$I^2 = \iint e^{-(x^2+y^2)}\,dx\,dy$` | `SQUARE TRICK :: I^2 = \left(\int_{-\infty}^{\infty} e^{-x^2}\,dx\right)\left(\int_{-\infty}^{\infty} e^{-y^2}\,dy\right)` | `Calling the 1D bell area $I$ seems stuck until we perform Poisson's legendary trick: multiply an $x$-bell by an identical $y$-bell! // Because $e^{-x^2}\cdot e^{-y^2} = e^{-(x^2+y^2)} = e^{-r^2}$, the product forms a perfectly circular **3D Gaussian dome** whose total volume is $I^2$.` | `Slice that circular 3D dome into concentric cylindrical shells of radius $r$.` |
| `2` | `Circular Symmetry Unlocks an Exact Antiderivative` | `$dA = 2\pi r\,dr$` | `POLAR SHELL :: I^2 = \int_{0}^{\infty} 2\pi r\,e^{-r^2}\,dr = \pi\left[-e^{-r^2}\right]_{0}^{\infty} = \pi` | `In 1D, the Gaussian curve $e^{-x^2}$ had no elementary antiderivative—yet in 2D polar shells, circular circumference supplies the magic extra factor $2\pi r$! // That factor $r$ is the exact derivative of $-r^2/2$, so every thin brass cylindrical shell integrates cleanly to $\pi(1 - e^{-R^2})$!` | `Let the shell radius $R$ expand to infinity and take the square root.` |
| `3` | `Take the Square Root: $I = \sqrt{\pi}$` | `$I = \sqrt{\pi} \approx 1.77245$` | `GAUSSIAN INTEGRAL :: \int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}` | `As $R$ sweeps past $2.5$, $e^{-R^2}$ vanishes to zero and the enclosed 3D dome volume locks onto exact $\pi \approx 3.14159$. // Taking the square root immediately reveals the hidden $\pi$ inside the 1D Normal Bell: $\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}$—the exact constant that will give us $\Gamma(\tfrac{1}{2}) = \sqrt{\pi}$!` | `Orbit the 3D dome and scrub radius $R$ to watch the volume converge to $\pi$.` |
| `4` | `Interactive 3D Gaussian Dome & Shell Lab` | `$R \in [0.2, 2.6]$` | `ENCLOSED VOLUME :: V(R) = \pi\left(1 - e^{-R^2}\right) \;\xrightarrow{R\to\infty}\; \pi` | `**Try this:** Drag the 3D dome to orbit into a side view, then scrub **radius** $R$ from $0.20$ outward to $2.60$ to watch the glowing brass cylindrical shell sweep out volume toward exact $\pi$. // **Notice:** by $R = 2.2$, over $99\%$ of the infinite dome's volume is already captured.` | `Now we know how to integrate $e^{-x^2}$. What if we watch random events decay in time like $e^{-t}$? In **Level 34**, waiting times give birth to $\Gamma(s)$!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$2\pi r\,dr$` | `Circumference times thickness of a circular shell—supplies the missing $r$ factor.` |
| `2` | `$e^{-r^2}$` | `Circularly symmetric height of the 3D Gaussian dome at radius $r = \sqrt{x^2+y^2}$.` |
