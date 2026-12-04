# Level 13 — The Explosion Wall ($r \to 1^-$)

Edit this file and save—Vite hot-reloads Level 13 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 13 // THE EXPLOSION WALL (r → 1)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E2 · DIVERGENCE"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Push r toward 0.98 to watch 1/(1-r) blow up"` |
| `blowup-curve` | `flow` | `220, 200, 1480, 660` | Plot of `1 / (1 - r)` climbing vertically toward the asymptote `r = 1` |
| `wall-r-1` | `barrier` | `1480, 180, 40, 700` | Vermilion vertical asymptote wall at `r = 1` |
| `overflow-bars` | `bar` | `240, 680, 1240, 160` | Geometric blocks overflowing as `r` approaches `1` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@blowup` | `blowup-curve, wall-r-1, overflow-bars` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Approaching r = 1` | `fit(blowup-curve, overflow-bars, pad=80)` | `blowup-curve, overflow-bars` | `wall-r-1` | `@hud` | `trace(blowup-curve, #B07D2B)` |
| `2` | `2 · The r = 1 Singularity` | `fit(blowup-curve, wall-r-1, pad=80)` | `blowup-curve, wall-r-1` | `overflow-bars` | `@hud` | `pulse(wall-r-1)` |
| `3` | `3 · Equal Blocks Never Shrink` | `fit(@blowup, pad=76)` | `@blowup` | `-` | `@hud` | `grow(overflow-bars, left)` |
| `4` | `4 · Explore the Explosion` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Dividing by a Vanishing Gap` | `$r = 0.9 \implies \frac{1}{1-r} = 10$` | `APPROACHING THE WALL :: S(r) = \frac{1}{1-r}` | `At $r = 0.5$, the geometric sum sits calmly at $2$. Push $r$ to $0.9$, and the denominator $(1 - r)$ narrows to $0.1$, catapulting the total to $10$. // At $r = 0.99$, the sum leaps to $100$—every tiny step closer to $1$ multiplies the height dramatically.` | `Now push all the way to the vermilion wall at $r = 1$.` |
| `2` | `At $r = 1$, the Box Shatters` | `$\lim_{r \to 1^-} \frac{1}{1-r} = +\infty$` | `EXPLOSION AT r = 1 :: \sum_{k=0}^{\infty} 1^k = 1 + 1 + 1 + \cdots = +\infty` | `When $r$ reaches $1$, the blocks stop shrinking altogether—you are stacking full-sized bricks $1 + 1 + 1 + \cdots$ forever. // No finite container can hold infinitely many unit bricks, so the curve rockets vertically up a **simple pole** at $r = 1$, foreshadowing the famous pole of $\zeta(s)$ at $s = 1$.` | `So terms *must* shrink toward zero to converge—but is shrinking to zero enough?` |
| `3` | `Shrinking to Zero Is Necessary—Not Enough` | `$r^k \not\to 0$ \| $\frac{1}{n} \to 0$` | `NECESSARY CONDITION :: \sum a_k < \infty \;\implies\; a_k \to 0` | `We just uncovered a first hard law of infinite series: if the individual terms do not fade toward zero, convergence is completely impossible. // Yet that sets up the most famous trap in all of calculus: what if the terms *do* fade to zero, like $\frac{1}{n}$, only slowly?` | `Push $r$ right up to the vermilion cliff yourself.` |
| `4` | `Interactive Blowup Lab` | `$r \in [0.50, 0.98]$` | `DIVERGENCE ASYMPTOTE :: \lim_{r \to 1^-} \frac{1}{1-r} = +\infty` | `**Try this:** Drag $r$ smoothly from $0.50$ to $0.98$ and watch the bars and height curve climb gently at first, then explode in the final few hundredths before $1$. // **Notice:** $S(r) = \frac{1}{1-r}$ still makes perfect algebraic sense for $r = 2$ (giving $-1$), even where the sum explodes—a first whisper of analytic continuation!` | `Now spring the trap: the terms $1, \frac{1}{2}, \frac{1}{3}, \frac{1}{4}, \dots$ shrink steadily to zero. Surely their sum must stay finite—right? **Level 14** proves your intuition spectacularly wrong.` |
