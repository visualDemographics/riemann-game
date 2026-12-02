# Level 12 — The Geometric Box ($\sum r^k = \frac{1}{1-r}$)

Edit this file and save—Vite hot-reloads Level 12 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 12 // THE GEOMETRIC BOX"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E2 · GEOMETRIC SERIES"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Slide ratio r in [0.1, 0.85]"` |
| `geo-track` | `frame` | `200, 260, 1520, 420` | Scaled horizontal track bounded by width `1 / (1 - r)` |
| `geo-blocks` | `bar` | `200, 320, 1180, 240` | Prussian Blue geometric bars `1 + r + r^2 + r^3 + ...` |
| `geo-limit-cap` | `barrier` | `1360, 240, 30, 460` | Forest Pine exact ceiling marker at `1 / (1 - r)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@series` | `geo-track, geo-blocks, geo-limit-cap` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Shrinking Ratio r < 1` | `fit(geo-track, geo-blocks, pad=80)` | `geo-track, geo-blocks` | `-` | `@hud, geo-limit-cap` | `grow(geo-blocks, left)` |
| `2` | `2 · Exact Ceiling 1/(1-r)` | `fit(@series, pad=76)` | `@series` | `-` | `@hud` | `pulse(geo-limit-cap)` |
| `3` | `3 · Closed-Form Shortcut` | `fit(@series, pad=76)` | `@series` | `-` | `@hud` | `pulse(geo-blocks, geo-limit-cap)` |
| `4` | `4 · Explore Ratio r` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `A Row of Blocks Shrinking by Factor $r$` | `$r \in (0, 1)$ \| $1 + r + r^2 + \dots$` | `GEOMETRIC SERIES :: S = 1 + r + r^2 + r^3 + \cdots` | `Replace $\frac{1}{2}$ with any shrinking factor $r < 1$. Start with a unit block of width $1$, then stack $r$, $r^2$, $r^3$, and so on—each bar is a scaled echo of the one before it.` | `Watch how one clever shift-and-subtract cancels the entire infinite tail at once.` |
| `2` | `Shift, Subtract, and Kill Infinity in One Line` | `$(1 - r)S = 1 \implies S = \frac{1}{1-r}$` | `TELESCOPING TRICK :: S - rS = 1 \;\implies\; S = \frac{1}{1-r}` | `Multiply the whole sum $S$ by $r$: every term shifts one notch right ($r + r^2 + r^3 + \cdots$). // Subtract $rS$ from $S$, and the entire infinite tail vaporizes—leaving just $1$, so $S = \frac{1}{1-r}$!` | `Hold onto that exact formula: it is about to become the bridge between primes and $\zeta(s)$.` |
| `3` | `The Secret Engine Behind Euler's Prime Product` | `$\frac{1}{1 - p^{-s}} = \sum_{k=0}^\infty p^{-ks}$` | `PRIME FACTOR EXPANSION :: \frac{1}{1 - p^{-s}} = 1 + p^{-s} + p^{-2s} + p^{-3s} + \cdots` | `Much later in our journey, setting $r = p^{-s}$ for each prime $p$ turns $\frac{1}{1 - p^{-s}}$ into a geometric sum over every power of $p$. // That one identity is how prime numbers enter the Riemann Hypothesis.` | `Slide $r$ live and test the green ceiling $\frac{1}{1-r}$.` |
| `4` | `Interactive Ratio Slider` | `$r \in [0.10, 0.85]$` | `CONVERGENCE CEILING :: \sum_{k=0}^{\infty} r^k = \frac{1}{1-r}, \quad \lvert r \rvert < 1` | `**Try this:** Slide $r$ from $0.10$ up to $0.85$ and watch the bars stretch while the Forest Pine ceiling $\frac{1}{1-r}$ retreats faster and faster to the right.` | `Notice how steeply that ceiling jumps as $r$ gets close to $1$. What happens when we push $r$ all the way into the wall at $r = 1$? **Level 13** watches the container shatter.` |
