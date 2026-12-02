# Level 18 — Meet Base $\zeta(s)$

Edit this file and save—Vite hot-reloads Level 18 in the browser immediately.
Tip: Press **`I`** in the browser to toggle the on-stage **Object ID Inspector** (hover any element to see its ID, click to copy).

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 18 // MEET BASE ζ(s)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E1 · BASE SERIES"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub σ > 1 and t to watch Σ n^{-s} converge"` |
| `s-plane-panel` | `panel` | `110, 170, 760, 740` | Left s-plane showing safe zone `Re(s) > 1` and probe `s = σ + it` |
| `safe-half-plane` | `zone` | `510, 190, 340, 700` | Sage-tinted half-plane `Re(s) > 1` where `Σ n^{-s}` converges absolutely |
| `wall-re-1` | `barrier` | `495, 190, 30, 700` | Terracotta vertical barrier at `Re(s) = 1` |
| `bridge-zeta` | `flow` | `870, 480 -> 1050, 480` | Brass summation bridge `ζ(s) = Σ_{n=1}^∞ n^{-s}` |
| `w-plane-panel` | `panel` | `1050, 170, 760, 740` | Right w-plane showing partial-sum spiral converging to `ζ(s)` |
| `spiral-chain` | `flow` | `1180, 310, 500, 460` | Cyan head-to-tail phasor chain `1^{-s} + 2^{-s} + ... + N^{-s}` |
| `zeta-limit-dot` | `node` | `1360, 460, 140, 140` | Exact `ζ(s)` limit target dot computed via Borwein acceleration |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@s-side` | `s-plane-panel, safe-half-plane, wall-re-1` |
| `@w-side` | `w-plane-panel, spiral-chain, zeta-limit-dot` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · The Safe Half-Plane` | `fit(s-plane-panel, safe-half-plane, wall-re-1, pad=80)` | `@s-side` | `bridge-zeta` | `@hud, @w-side` | `pulse(safe-half-plane)` |
| `2` | `2 · Head-to-Tail Spiral` | `fit(w-plane-panel, spiral-chain, pad=80)` | `w-plane-panel, spiral-chain, bridge-zeta` | `@s-side` | `@hud, zeta-limit-dot` | `flow(bridge-zeta, #B07D2B, 2); trace(spiral-chain, #1D4E89)` |
| `3` | `3 · Locking Onto ζ(s)` | `fit(w-plane-panel, spiral-chain, zeta-limit-dot, pad=76)` | `@w-side, bridge-zeta` | `@s-side` | `@hud` | `pulse(zeta-limit-dot)` |
| `4` | `4 · Explore Base ζ(s)` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `The Safe Harbor: $\operatorname{Re}(s) > 1$` | `$\operatorname{Re}(s) > 1$ \| $\zeta(s) = \sum_{n=1}^\infty n^{-s}$` | `ABSOLUTE CONVERGENCE :: \sum_{n=1}^{\infty} \lvert n^{-s} \rvert = \sum_{n=1}^{\infty} n^{-\sigma} < \infty \quad (\sigma > 1)` | `Every point $s = \sigma + it$ to the right of the vermilion wall $\operatorname{Re}(s) = 1$ sits inside a safe harbor: because $\sigma > 1$, Level 15's $p$-series test guarantees the step lengths $n^{-\sigma}$ have a finite total length.` | `Cross the brass bridge to watch the $60$-term chain assemble in the $w$-plane.` |
| `2` | `Sixty Spinning Atoms Coil Toward Home` | `$S_N(s) = \sum_{n=1}^N n^{-s}$ \| $N = 60$` | `THE BASE ZETA SUM :: \zeta(s) = \sum_{n=1}^{\infty} \frac{1}{n^s} = 1 + \frac{1}{2^s} + \frac{1}{3^s} + \cdots` | `Watch the blue partial-sum chain snake out from $0$, leap to $1$, then bend into a tightening nautilus shell. // Every single complex input $s$ in the blue half-plane paints its own unique spiral.` | `Check whether that $60$-term tip matches the true infinite limit.` |
| `3` | `Dead-On Match With Exact $\zeta(s)$` | `$\zeta(2 + 14i)$ \| $\text{err} < 10^{-8}$` | `CONVERGENT LIMIT :: \zeta(2 + 14i) = \lim_{N \to \infty} \sum_{n=1}^{N} n^{-(2+14i)}` | `The brass target dot is computed independently to $< 10^{-8}$ accuracy—and our $60$-term chain spirals straight into its bullseye. // You have just rebuilt the entire blue half of Level 00 from first principles!` | `Steer $s$ across the safe half-plane yourself.` |
| `4` | `Interactive Base $\zeta(s)$ Observatory` | `$\sigma \in [1.15, 3.5]$ \| $t \in [0, 25]$` | `BASE FORM ($\operatorname{Re}(s) > 1$) :: \zeta(s) = \sum_{n=1}^{\infty} n^{-s}` | `**Try this:** Pull $\sigma$ up to $3.5$ and watch the spiral collapse into a tiny blip right near $1$ (since $2^{-3.5}$ is already tiny). Then pull $\sigma$ down toward $1.15$ and watch the spiral swell dangerously wide.` | `We have reached the exact base sum from Level 00 Beat 1. Now let's do the forbidden thing: push $\sigma$ straight into the vermilion wall at $\operatorname{Re}(s) = 1$ in **Level 19**, and watch the spiral lose its grip.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$n^{-\sigma}$` | `Controls absolute convergence: $\sum n^{-\sigma} < \infty$ if and only if $\sigma > 1$.` |
| `2` | `$e^{-it\ln n}$` | `Twists the partial sums into a spiral whose center is $\zeta(\sigma + it)$.` |
