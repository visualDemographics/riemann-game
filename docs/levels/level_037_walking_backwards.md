# Level 37 — Walking Backwards

Edit this file and save—Vite hot-reloads Level 37 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 37 // WALKING BACKWARDS (THE POLE FENCE)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · CONTINUATION"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub s leftward past 0 and orbit the 3D |Γ(s)| pole fence"` |
| `walk-real-panel` | `panel` | `60, 170, 520, 740` | Left real graph of `Γ(s)` on `[-3.6, 3.2]` alternating signs across poles `0, -1, -2, -3` |
| `walk-real-curve` | `flow` | `95, 250, 450, 560` | Exact real branches of `Γ(s)` plus Vermilion pole asymptotes |
| `walk-3d-poles` | `panel` | `610, 170, 600, 740` | Center interactive 3D `|Γ(s)|` landscape showing the row of volcanic poles at `0, -1, -2, -3` |
| `walk-step-panel` | `panel` | `1240, 170, 620, 740` | Right backward-step ledger `Γ(s) = Γ(s+k) / [s(s+1)···(s+k-1)]` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@wreal` | `walk-real-panel, walk-real-curve` |
| `@w3d` | `walk-3d-poles` |
| `@wstep` | `walk-step-panel` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Flip the Staircase Backward` | `fit(@wreal, @wstep, pad=72)` | `@wreal, @wstep` | `-` | `@hud, @w3d` | `trace(walk-real-curve, #1D4E89)` |
| `2` | `2 · 3D Volcanic Pole Fence` | `fit(@wreal, @w3d, pad=72)` | `@wreal, @w3d` | `-` | `@hud, @wstep` | `pulse(walk-3d-poles)` |
| `3` | `3 · Alternating Signs & Zero Zeros` | `fit(@wreal, @w3d, @wstep, pad=66)` | `@wreal, @w3d, @wstep` | `-` | `@hud` | `trace(walk-real-curve, #B07D2B)` |
| `4` | `4 · Explore Backward Continuation` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Invert $\Gamma(s+1) = s\,\Gamma(s)$ to Cross the Wall` | `$\Gamma(s) = \frac{\Gamma(s+1)}{s}$` | `BACKWARD STEP :: \Gamma(s) = \frac{\Gamma(s+1)}{s} = \frac{\Gamma(s+k)}{s(s+1)\cdots(s+k-1)}` | `Euler's integral diverges for $\operatorname{Re}(s) \le 0$, yet the Crystal Lock from World 3 guarantees that **any analytic continuation is unique**! // Simply rewrite the staircase rule backwards as $\Gamma(s) = \frac{\Gamma(s+1)}{s}$: knowing $\Gamma$ on $(0, \infty)$ immediately defines it on $(-1, 0)$, then $(-2, -1)$, and all the way to $-\infty$!` | `Look at what erupts in 3D every time the denominator hits zero.` |
| `2` | `An Infinite Fence of Volcanic Poles at $0, -1, -2, \dots$` | `$s = -n \implies \text{pole}$` | `RESIDUE LAW :: \operatorname{Res}_{s = -n} \Gamma(s) = \frac{(-1)^n}{n!}` | `Each backward step divides by $s, s+1, s+2, \dots$, so whenever $s$ lands on $0, -1, -2, -3, \dots$, $\lvert\Gamma(s)\rvert$ erupts vertically like Level 28's volcanic pole! // Orbit the center 3D landscape to see that unmistakable **picket fence of red chimneys** marching down the negative real axis while $\operatorname{Re}(s) > 0$ stays completely smooth.` | `Check the signs between poles—and notice $\Gamma(s)$ never hits zero anywhere.` |
| `3` | `Why $\Gamma(s)$ Has No Zeros Anywhere in $\mathbb{C}$` | `$\Gamma(s) \neq 0 \;\forall s \in \mathbb{C}$` | `ALTERNATING BRANCHES :: \Gamma(-1/2) = -2\sqrt{\pi}, \qquad \Gamma(-3/2) = +\frac{4}{3}\sqrt{\pi}` | `Between consecutive negative integers, dividing by one more negative factor flips the sign of $\Gamma(s)$ from negative on $(-1,0)$ to positive on $(-2,-1)$ and back again. // Crucially, $\Gamma(s)$ never crosses zero anywhere in the complex plane—which is why its poles will later cancel Riemann's trivial zeros!` | `Scrub $s$ across negative integers and orbit the 3D pole fence live.` |
| `4` | `Interactive Gamma Continuation & 3D Pole Fence` | `$s \in [-3.5, 3.0]$` | `MEROMORPHIC CRYSTAL :: \Gamma(s) \text{ analytic on } \mathbb{C}\setminus\{0, -1, -2, \dots\}` | `**Try this:** Slide $s$ across $-0.50, -1.50, -2.50$ to watch the brass probe hop across alternating negative and positive arches while the right ledger shows the exact backward factors. // Then drag the 3D landscape to inspect how the volcanic poles shrink in residue like $(-1)^n/n!$ as you march left.` | `Before we prove Euler's famous reflection formula $\Gamma(s)\Gamma(1-s) = \pi/\sin(\pi s)$, we need one tiny geometric bridge: **Level 38's Beta Bridge** $B(a, b)$!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `1` | `$s(s+1)\cdots(s+k-1)$` | `Denominator product that shifts $s$ safely into $\operatorname{Re}(s+k) > 0$ and creates poles at $-n$.` |
| `2` | `$(-1)^n / n!$` | `Exact residue of the simple pole at $s = -n$: alternating signs, rapidly shrinking height.` |
