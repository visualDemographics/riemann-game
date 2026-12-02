# Level 19 — The $\operatorname{Re}(s) = 1$ Wall

Edit this file and save—Vite hot-reloads Level 19 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 19 // THE Re(s) = 1 WALL"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E1 · BOUNDARY"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Drag σ toward 1.00 to watch the spiral uncoil"` |
| `s-wall-panel` | `panel` | `110, 170, 760, 740` | Left s-plane showing probe `s = σ + it` pressing against `Re(s) = 1` |
| `red-barrier` | `barrier` | `475, 190, 40, 700` | Vermilion barrier at `Re(s) = 1` where `Σ n^{-s}` stops converging |
| `w-uncoil-panel` | `panel` | `1050, 170, 760, 740` | Right w-plane showing partial sums uncoiling as `σ → 1⁺` |
| `uncoil-spiral` | `flow` | `1160, 260, 540, 560` | Vermilion/Blue uncoiled partial-sum chain failing to close when `σ ≤ 1` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@wall` | `s-wall-panel, red-barrier` |
| `@uncoil` | `w-uncoil-panel, uncoil-spiral` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Approach Re(s) = 1` | `fit(@wall, pad=80)` | `@wall` | `@uncoil` | `@hud` | `pulse(red-barrier)` |
| `2` | `2 · Spiral Uncoils` | `fit(@uncoil, pad=80)` | `@uncoil` | `@wall` | `@hud` | `trace(uncoil-spiral, #C0392B)` |
| `3` | `3 · Formula Breaks, Function Survives` | `fit(@wall, @uncoil, pad=76)` | `@wall, @uncoil` | `-` | `@hud` | `pulse(red-barrier, uncoil-spiral)` |
| `4` | `4 · Explore the Wall` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Pressing Against the Vermilion Wall` | `$\sigma \to 1^+$ \| $\operatorname{Re}(s) = 1$` | `DIVERGENCE BOUNDARY :: \operatorname{Re}(s) = 1 \implies \lvert n^{-s} \rvert = \frac{1}{n}` | `Slide $s$ leftward until $\sigma$ touches $1$. The instant you arrive, every link length becomes $\frac{1}{n}$—the exact divergent harmonic staircase from Level 14.` | `Even with $t > 0$ spinning the links, watch what happens to the spiral.` |
| `2` | `The Spiral Uncoils and Refuses to Settle` | `$\sum_{n=1}^N n^{-1-it}$` | `NON-CONVERGENT RING :: \sum_{n=1}^{N} n^{-1-it} \not\to \text{limit}` | `Look at the vermilion chain on the right: instead of tightening onto a point, the partial sums orbit endlessly on a wide, restless loop. // Push $\sigma < 1$, and the loops spiral *outward* into chaos.` | `Stop and ask the single most important question in complex analysis.` |
| `3` | `A Formula Can Die While the Function Lives On` | `$\text{Series} \neq \text{Function}$` | `FORMULA BREAKDOWN :: \sum_{n=1}^{\infty} n^{-s} \text{ diverges on } \operatorname{Re}(s) \le 1` | `Here is the mental breakthrough that unlocks everything ahead: **a series is only one recipe for a function, not the function itself.** // Just as $\frac{1}{1-r}$ still makes sense at $r = -2$ even though $1 + r + r^2 + \cdots$ explodes there, $\zeta(s)$ lives smoothly past $\operatorname{Re}(s) = 1$.` | `Scrub $\sigma$ across $1.00$ yourself to witness the exact snap.` |
| `4` | `Interactive Wall Probe` | `$\sigma \in [0.85, 2.50]$ \| $t \in [1, 22]$` | `WALL AT $\sigma = 1$ :: \text{Convergence requires } \operatorname{Re}(s) > 1` | `**Try this:** Slide $\sigma$ smoothly across $1.00$ from $1.25$ down to $0.85$ and watch the calm blue spiral snap into a flaring vermilion orbit the moment you cross the wall.` | `The base sum $\sum n^{-s}$ is dead at $\operatorname{Re}(s) = 1$—yet all the mystery zeros of the Riemann Hypothesis live to the *left* of this wall! In **Level 20**, we pull Level 16's alternating $\eta(s)$ key out of our pocket and breach the wall.` |
