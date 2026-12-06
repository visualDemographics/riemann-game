# Level 34 — Waiting Times & Decay

Edit this file and save—Vite hot-reloads Level 34 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 34 // WAITING TIMES & DECAY (BIRTH OF Γ)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · EULER INTEGRAL"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub s to watch t^{s-1} battle e^{-t} and compute Γ(s)"` |
| `wait-factors-panel` | `panel` | `60, 160, 540, 758` | Left panel showing growth `t^{s-1}` (blue) battling decay `e^{-t}` (red) |
| `wait-growth` | `flow` | `110, 250, 455, 430` | Prussian Blue power growth curve `t^{s-1}` |
| `wait-decay` | `flow` | `110, 250, 455, 430` | Vermilion exponential decay curve `e^{-t}` |
| `wait-cube-3d` | `panel` | `620, 160, 570, 758` | Center interactive 3D cube `[0, t]^3` dissected into `3! = 6` congruent permutation tetrahedra |
| `gamma-area-panel` | `panel` | `1210, 160, 650, 758` | Right Euler integral `Γ(s) = ∫ t^{s-1} e^{-t} dt` vs. true probability curve and 900 stopwatch trials |
| `gamma-integrand` | `flow` | `1260, 350, 575, 340` | Burnished Brass product pulse `t^{s-1} e^{-t}` whose area is exact `Γ(s)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@factors` | `wait-factors-panel, wait-growth, wait-decay` |
| `@cube3d` | `wait-cube-3d` |
| `@garea` | `gamma-area-panel, gamma-integrand` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Power Growth vs. Decay` | `fit(@factors, pad=74)` | `@factors` | `-` | `@hud, @cube3d, @garea` | `trace(wait-growth, #1D4E89); trace(wait-decay, #C0392B, 0.45)` |
| `2` | `2 · 3D Cube Overcounts by 3! = 6` | `fit(@cube3d, pad=70)` | `@cube3d` | `@factors` | `@hud, @garea` | `pulse(wait-cube-3d)` |
| `3` | `3 · Total Area Equals Γ(s)` | `fit(@cube3d, @garea, pad=68)` | `@cube3d, @garea` | `@factors` | `@hud` | `trace(gamma-integrand, #B07D2B); pulse(gamma-area-panel)` |
| `4` | `4 · Explore Euler's Gamma Integral` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Random Clicks, Not a Metronome: Measuring Waiting Time` | `$\text{Avg } 1/\text{s}$ \| $t^{s-1}$ \| $e^{-t}$` | `WAITING KERNEL :: f_s(t) = t^{s-1}\,e^{-t} \quad (t > 0)` | `Imagine a Geiger counter clicking at an **average** of $1$ click per second—not a steady metronome, but pure memoryless chance with random bursts and quiet gaps. Start a stopwatch at $t = 0$ and measure the waiting time $T$ until click #$n$ arrives. // For click #$n$ to land at time $t$, $n-1$ earlier clicks must land inside $[0, t]$ (giving a blue time-volume factor $t^{n-1}$) while no extra clicks sneak in (red survival factor $e^{-t}$).` | `Multiply those two factors together and see why $(n-1)!$ appears!` |
| `2` | `The 3D Cube Dissection: Why $n = 4$ Overcounts by $3! = 6$` | `$\text{Cube } t^3 = 6 \times \frac{t^3}{6}$` | `TRUE PROBABILITY :: p_4(t) = \frac{t^{3}}{3!}\,e^{-t} \implies \int_0^{\infty} p_4(t)\,dt = 1` | `Wait for click #$4$: three earlier clicks must land in $[0, t]$, giving a 3D cube $[0, t]^3$ of volume $t^3$. Drag the 3D cube to see how it slices into exact $3! = 6$ **congruent tetrahedra** sharing the main diagonal! // Only the **one green tetrahedron** ($t_1 < t_2 < t_3$) is chronologically ordered; all $6$ dots inside the cube are just the $6$ shuffled permutations of the **exact same three clicks**—so $t^3$ overcounts by $3! = 6$!` | `Now multiply $\int_0^\infty \frac{t^3}{3!}e^{-t}\,dt = 1$ by $3!$ to see Euler's integral.` |
| `3` | `Euler's Integral Smoothly Interpolates $(n-1)!$` | `$\Gamma(s) = \int_0^{\infty} t^{s-1} e^{-t}\,dt$` | `GAMMA FUNCTION :: \Gamma(s) = \int_{0}^{\infty} t^{s-1}\,e^{-t}\,dt \quad (\operatorname{Re}(s) > 0)` | `Multiply $\int_0^\infty \frac{t^{n-1}}{(n-1)!} e^{-t}\,dt = 1$ on both sides by $(n-1)!$, and out pops $\int_0^\infty t^{n-1} e^{-t}\,dt = (n-1)!$. // Notice the miracle: the integrand $t^{s-1} e^{-t}$ works for **any** positive real (or complex) $s$—not just whole integers—giving Euler's smooth Gamma function $\Gamma(s)$!` | `Scrub $s$ and time $t$ to compare the green area-1 probability curve against the brass area-$\Gamma(s)$ curve.` |
| `4` | `Interactive Waiting-Time & Factorial Lab` | `$s \in [0.5, 5.5]$ \| $t \in [0.2, 9.5]$` | `FACTORIAL MATCH :: \Gamma(n) = \int_0^{\infty} t^{n-1}e^{-t}\,dt = (n-1)!` | `**Try this:** Compare the **green dashed true probability curve** (hugging the $900$ simulated stopwatch bars, area $= 1$) against the **brass Euler curve** ($\Gamma(s)$ times taller!). At $s = 3$, brass is $2! = 2\times$ taller; at $s = 4$, it is $3! = 6\times$ taller! // Scrub **time** $t$ to $8.0$ to watch $e^{-t}$ crush $t^{s-1}$, then slide down to $s = 0.50$ to see the integrable spike of area $\sqrt{\pi} \approx 1.772$.` | `Can we also prove $\Gamma(s+1) = s\,\Gamma(s)$ directly for non-integers like $s = 2.5$? In **Level 35**, **Integration by Parts** proves the staircase law for all $s$!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$t^{s-1}$` | `Continuous power weight that smoothly replaces discrete step counting.` |
| `3` | `$e^{-t}$` | `Exponential damper guaranteeing convergence as $t \to \infty$ for every $s$.` |
