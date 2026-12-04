# Level 14 — The Harmonic Cliff ($1 + \frac{1}{2} + \frac{1}{3} + \dots$)

Edit this file and save—Vite hot-reloads Level 14 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 14 // THE HARMONIC CLIFF"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E2 · ORESME PROOF"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Add Oresme dyadic groups k = 1..8"` |
| `harmonic-bars` | `bar` | `180, 240, 1560, 560` | Individual harmonic bars `1, 1/2, 1/3, 1/4, ..., 1/16` |
| `oresme-groups` | `frame` | `520, 240, 1220, 560` | Brass dyadic brackets grouping `(1/3+1/4)`, `(1/5+...+1/8)`, `(1/9+...+1/16)` |
| `half-floor` | `barrier` | `180, 510, 1560, 40` | Vermilion horizontal `1/2`-height floor proving each group exceeds `1/2` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@oresme` | `harmonic-bars, oresme-groups, half-floor` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Terms Shrink to Zero` | `fit(harmonic-bars, pad=80)` | `harmonic-bars` | `-` | `@hud, oresme-groups, half-floor` | `grow(harmonic-bars, bottom)` |
| `2` | `2 · Oresme’s Dyadic Groups` | `fit(oresme-groups, half-floor, pad=80)` | `harmonic-bars, oresme-groups, half-floor` | `-` | `@hud` | `pulse(oresme-groups, half-floor)` |
| `3` | `3 · Infinitely Many 1/2 Blocks` | `fit(@oresme, pad=76)` | `@oresme` | `-` | `@hud` | `pulse(half-floor)` |
| `4` | `4 · Explore Harmonic Divergence` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `The Quietest Divergence in Mathematics` | `$\frac{1}{n} \to 0$` | `THE HARMONIC SERIES :: H = 1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} + \cdots` | `Look at the harmonic series $1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} + \cdots$. The pieces shrink steadily toward zero—after a million terms, you are adding just one millionth! // Yet around 1350, the medieval scholar Nicole Oresme found a devastating two-second proof that this sum climbs past every finite ceiling in the universe.` | `Watch how Oresme bundled the tail into powers of two.` |
| `2` | `Oresme's Secret: Endless $\frac{1}{2}$ Blocks` | `$\frac{1}{3}+\frac{1}{4} > \frac{2}{4} = \frac{1}{2}$` | `ORESME'S LOWER BOUND :: \underbrace{\frac{1}{3}+\frac{1}{4}}_{> 1/2} + \underbrace{\frac{1}{5}+\cdots+\frac{1}{8}}_{> 1/2} + \cdots` | `Bundle the next $2$ terms ($\frac{1}{3} + \frac{1}{4}$): both beat $\frac{1}{4}$, so their combined area exceeds $\frac{1}{2}$. // Bundle the next $4$ terms ($\frac{1}{5} \dots \frac{1}{8}$): all four beat $\frac{1}{8}$, so they exceed $\frac{1}{2}$ again. Next $8$ terms? Over $\frac{1}{2}$ again—an endless staircase of half-unit steps!` | `See why this single medieval proof explains the pole of $\zeta(s)$.` |
| `3` | `You Just Discovered the Pole $\zeta(1) = \infty$` | `$\sum_{n=1}^\infty \frac{1}{n} = +\infty$` | `THE POLE AT s = 1 :: \zeta(1) = \sum_{n=1}^{\infty} \frac{1}{n} = +\infty` | `Stacking $\frac{1}{2} + \frac{1}{2} + \frac{1}{2} + \cdots$ forever grows slowly like $\ln N$, yet it has no upper bound whatsoever. // Remember the vermilion wall at $\operatorname{Re}(s) = 1$ from Level 00? You are staring directly at its cause: the harmonic series *is* $\zeta(1)$.` | `Stack Oresme's dyadic groups yourself to watch the staircase climb.` |
| `4` | `Interactive Oresme Grouper` | `$\text{Groups } k \in [1, 4]$` | `LOGARITHMIC CLIMB :: H_{2^k} > 1 + \frac{k}{2}` | `**Try this:** Slide **Groups** from $1$ up to $4$ and watch each new dyadic bundle double in term count just to buy another guaranteed $+\frac{1}{2}$ of total area. // **Why it matters:** shrinking terms ($a_n \to 0$) are never enough on their own—convergence is a race between how fast terms shrink and how many of them pile up.` | `At exponent $p = 1$, the sum barely escapes to infinity. What if we tilt the exponent just a hair steeper—to $p = 1.01$ or $p = 2$? **Level 15** reveals the razor-sharp switch at $p = 1$.` |
