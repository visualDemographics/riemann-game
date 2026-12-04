# Level 15 — The $p$-Series Switch ($\sum n^{-p}$)

Edit this file and save—Vite hot-reloads Level 15 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 15 // THE p-SERIES SWITCH"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E2 · BASIL PROBLEM"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Slide exponent p across [0.8, 3.0]"` |
| `p-bars` | `bar` | `180, 220, 920, 620` | Bars `1, 2^{-p}, 3^{-p}, ..., 12^{-p}` showing decay speed |
| `p-gauge` | `panel` | `1160, 240, 580, 580` | Right gauge comparing `p <= 1` (divergent) vs. `p > 1` (convergent `ζ(p)`) |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@pview` | `p-bars, p-gauge` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · At p = 1: Divergence` | `fit(p-bars, pad=80)` | `p-bars` | `p-gauge` | `@hud` | `grow(p-bars, bottom)` |
| `2` | `2 · Switch p > 1` | `fit(@pview, pad=80)` | `@pview` | `-` | `@hud` | `pulse(p-gauge)` |
| `3` | `3 · Euler’s π²/6 at p = 2` | `fit(@pview, pad=76)` | `@pview` | `-` | `@hud` | `pulse(p-bars, p-gauge)` |
| `4` | `4 · Explore Exponent p` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Standing on a Mathematical Knife-Edge` | `$p = 1 \implies \sum n^{-1} = \infty$` | `THRESHOLD AT p = 1 :: \sum_{n=1}^{\infty} \frac{1}{n^p} \begin{cases} = \infty & p \le 1 \\ < \infty & p > 1 \end{cases}` | `At $p = 1$, the harmonic series $\sum \frac{1}{n^1}$ slips over the cliff into infinity—each Oresme bundle still refuses to shrink below $\frac{1}{2}$. // Now ask a sharp question: how much steeper must the exponent $p$ get before the infinite tail finally surrenders and locks to a finite number?` | `Tilt $p$ even slightly past $1$ and watch the tail collapse.` |
| `2` | `Any $p > 1$ Snaps the Infinite Sum Finite` | `$p > 1 \implies \sum n^{-p} < \infty$` | `FINITE TAIL BOUND :: \sum_{n=1}^{\infty} \frac{1}{n^p} < 1 + \frac{1}{p - 1} \quad (p > 1)` | `Not $p = 2$, not $p = 1.5$—*any* exponent strictly greater than $1$, even $p = 1.0001$, crushes the dyadic blocks into a shrinking geometric series! // That single razor-thin switch at $p = 1$ is why the real part $\sigma = \operatorname{Re}(s) > 1$ defines the safe harbor for $\zeta(s)$.` | `Test this switch at the most famous stop of all: $p = 2$.` |
| `3` | `At $p = 2$, Circles Sneak Into Counting Numbers` | `$\zeta(2) = \frac{\pi^2}{6} \approx 1.6449$` | `EULER'S BASEL IDENTITY :: \zeta(2) = \sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}` | `Add the reciprocals of the squares: $1 + \frac{1}{4} + \frac{1}{9} + \frac{1}{16} + \cdots$. // In 1734, young Leonhard Euler stunned Europe by proving this sum equals $\frac{\pi^2}{6}$—a breathtaking first clue that $\zeta(s)$ secretly weaves whole numbers together with circles and $\pi$.` | `Flip the $p$-series switch across $p = 1$ yourself.` |
| `4` | `Interactive $p$-Series Switch` | `$p \in [0.80, 3.00]$` | `REAL ZETA SLICE :: \zeta(p) = \sum_{n=1}^{\infty} n^{-p} \quad (p > 1)` | `**Try this:** Slide $p$ slowly from $0.80$ across $1.00$ to $2.00$, watching the bars and gauge snap from runaway vermilion divergence into calm Forest Pine convergence. // **Notice:** $p = 1.00$ is an exact phase transition—to the right lies the convergent half-plane of $\zeta(s)$, and to the left the base sum diverges.` | `At $p = 1$, positive terms pile up to $+\infty$. Before we even bring in complex numbers, can we rescue the harmonic series at $p = 1$ using nothing more than **minus signs**? Watch the zig-zag trick in **Level 16**.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$n^{-p}$` | `Decay rate of the $n$-th bar; faster decay pulls the tail below a finite integral bound.` |
| `2` | `$\frac{1}{p - 1}$` | `Integral tail ceiling that blows up precisely as $p \to 1^+$.` |
