# Level 31 — Galton Board & Factorials

Edit this file and save—Vite hot-reloads Level 31 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 31 // GALTON BOARD & FACTORIALS"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · COMBINATORICS"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub rows n and bin k to inspect C(n,k) and n!"` |
| `galton-panel` | `panel` | `70, 170, 820, 740` | Left Galton pegboard showing rows `0..n` and Pascal path counts |
| `galton-path` | `flow` | `200, 240, 560, 440` | Burnished Brass highlighted paths landing in bin `k` |
| `pascal-bars` | `panel` | `940, 170, 910, 740` | Right binomial histogram `C(n,k) / 2^n` with exact factorial formula |
| `pascal-active` | `zone` | `1020, 280, 750, 500` | Highlighted bin `k` bar showing exact `n! / (k!(n-k)!)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@galton` | `galton-panel, galton-path` |
| `@hist` | `pascal-bars, pascal-active` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Pegs Split Every Ball 50/50` | `fit(@galton, pad=74)` | `@galton` | `-` | `@hud, @hist` | `trace(galton-path, #B07D2B)` |
| `2` | `2 · Counting Paths Builds Pascal` | `fit(@galton, @hist, pad=70)` | `@galton, @hist` | `-` | `@hud` | `grow(pascal-active, bottom); pulse(pascal-active)` |
| `3` | `3 · Factorials Count Arrangements` | `fit(@hist, pad=74)` | `@hist` | `@galton` | `@hud` | `pulse(pascal-active)` |
| `4` | `4 · Explore Galton & n!` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Drop a Marble Through a Grid of Pegs` | `$n \text{ rows}$ \| $2^n \text{ paths}$` | `PATH COUNT :: \binom{n}{k} = \frac{n!}{k!\,(n-k)!}` | `To build Riemann's Gamma function from the ground up, we start with the simplest physical machine in mathematics: a **Galton board**. // Drop a marble onto row after row of triangular pegs—at each peg, it bounces left or right, tracing one of $2^n$ equally likely paths down to the bottom bins.` | `Watch how the paths pile up into Pascal's triangle and binomial bars.` |
| `2` | `Middle Bins Collect Far More Paths Than Edges` | `$\binom{n}{k}$` | `PASCAL RULE :: \binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}` | `Only one single path reaches the far-left or far-right edge, because the marble must bounce the exact same way every time. // By contrast, the center bins collect **hundreds of zigzag routes**—every peg simply adds the path counts arriving from its two upper neighbors.` | `Read the exact factorial formula behind every bin height.` |
| `3` | `Factorials $n!$ Are the Discrete Engine Underneath` | `$n! = 1 \cdot 2 \cdots n$` | `FACTORIAL :: n! = \prod_{j=1}^{n} j, \qquad 0! = 1` | `Landing in bin $k$ after $n$ rows means choosing which $k$ bounces went right and which $n-k$ went left, giving $\binom{n}{k} = \frac{n!}{k!(n-k)!}$. // That discrete product $n!$ only lives on whole integers $0, 1, 2, \dots$—and our entire World 4 quest is to turn it into a smooth complex crystal $\Gamma(s)$.` | `Increase the peg rows $n$ and inspect individual bins $k$ live.` |
| `4` | `Interactive Galton Board & Factorial Lab` | `$n \in [2, 12]$ \| $k \in [0, n]$` | `BINOMIAL PROBABILITY :: P(X = k) = \frac{1}{2^n}\binom{n}{k}` | `**Try this:** Slide **rows** $n$ up from $6$ to $12$ and watch the discrete Prussian Blue bars tighten into a graceful, symmetric silhouette. // Then sweep **bin** $k$ from $0$ across the center to compare edge rarity against the towering middle peak.` | `What smooth curve do those binomial bars converge to as $n \to \infty$? In **Level 32**, Pascal's triangle melts into the **Normal Bell** $e^{-x^2}$.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `1` | `$n!$` | `Total ways to order all $n$ left/right bounces along a path.` |
| `1` | `$k!\,(n-k)!$` | `Divides out indistinguishable reorderings among the $k$ right and $n-k$ left steps.` |
