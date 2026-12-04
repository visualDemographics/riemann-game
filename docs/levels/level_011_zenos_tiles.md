# Level 11 — Zeno’s Tiles ($\frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \dots$)

Edit this file and save—Vite hot-reloads Level 11 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 11 // ZENO'S TILES (Σ 2^{-k})"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E2 · CONVERGENCE"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub tile count N from 1 to 12"` |
| `unit-box` | `frame` | `460, 260, 1000, 560` | Unit square box of total area `1` awaiting infinite tiles |
| `tile-half` | `bar` | `460, 260, 500, 560` | Prussian Blue first tile covering `1/2` of the unit box |
| `tile-quarter` | `bar` | `960, 260, 500, 280` | Burnished Brass second tile covering `1/4` of the unit box |
| `tile-tail` | `group` | `960, 540, 500, 280` | Forest Pine shrinking tiles `1/8, 1/16, 1/32, ...` filling the remaining corner |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@tiles` | `tile-half, tile-quarter, tile-tail` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Drop the 1/2 Tile` | `fit(unit-box, tile-half, pad=80)` | `unit-box, tile-half` | `-` | `@hud, tile-quarter, tile-tail` | `grow(tile-half, left)` |
| `2` | `2 · Add 1/4 of the Box` | `fit(unit-box, tile-half, tile-quarter, pad=80)` | `unit-box, tile-half, tile-quarter` | `-` | `@hud, tile-tail` | `grow(tile-quarter, left)` |
| `3` | `3 · Infinite Tiles Fit Inside 1` | `fit(unit-box, @tiles, pad=76)` | `unit-box, @tiles` | `-` | `@hud` | `pulse(tile-tail)` |
| `4` | `4 · Explore Zeno’s Box` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Can Infinitely Many Pieces Fit Inside a Finite Box?` | `$S_1 = \frac{1}{2}$ \| $\text{Remaining} = \frac{1}{2}$` | `FIRST TILE :: S_1 = \frac{1}{2}, \quad 1 - S_1 = \frac{1}{2}` | `At first glance, adding infinitely many positive numbers sounds like it *must* overflow to infinity—that exact puzzle haunted the ancient Greek philosopher Zeno for centuries. // Test that intuition on a $1 \times 1$ square box: drop a tile of area $\frac{1}{2}$ into the left half, and exactly $\frac{1}{2}$ of the box remains empty.` | `Now drop a second tile that fills half of the leftover space.` |
| `2` | `Every New Tile Cuts the Leftover Gap in Half` | `$S_2 = \frac{1}{2} + \frac{1}{4} = \frac{3}{4}$` | `PARTIAL SUMS :: S_N = \sum_{k=1}^{N} \frac{1}{2^k} = 1 - \frac{1}{2^N}` | `The brass $\frac{1}{4}$ tile fills half of what is left, leaving $\frac{1}{4}$ empty; the next tile $\frac{1}{8}$ leaves just $\frac{1}{8}$, and so on forever. // Because every new step only ever consumes *half* of the remaining gap, the tiles can never spill over the border of the unit square.` | `Keep dropping tiles forever and watch the empty sliver disappear.` |
| `3` | `Infinitely Many Steps, Exact Finite Total` | `$\sum_{k=1}^\infty 2^{-k} = 1$` | `CONVERGENT INFINITE SUM :: \sum_{k=1}^{\infty} \frac{1}{2^k} = 1` | `An infinite sum never means you finish counting an endless list of tiles—it means the partial sums lock onto a single exact ceiling with zero wasted space. // Here, as $N \to \infty$, the leftover sliver $2^{-N}$ shrinks past every measurable threshold, sealing the exact total at $1$.` | `Drop tiles one by one yourself and watch $S_N$ close the gap.` |
| `4` | `Interactive Tile Counter` | `$N \in [2, 12]$` | `ZENO GEOMETRIC BOUND :: S_N = 1 - 2^{-N} < 1` | `**Try this:** Slide $N$ from $2$ up to $12$ and watch the leftover white corner vanish while $S_N$ climbs to $0.9998$. // **Why it matters:** this exact idea—that an infinite list of shrinking pieces can lock onto one precise target—is the foundation for making sense of $\zeta(s) = \sum_{n=1}^\infty n^{-s}$.` | `Halving worked because each tile shrank by factor $\frac{1}{2}$. What if each block shrinks by *any* ratio $r < 1$? In **Level 12**, one two-line trick locks the entire sum inside a closed formula.` |
