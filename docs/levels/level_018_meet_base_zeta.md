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
| `s-plane-panel` | `panel` | `70, 170, 490, 740` | Left s-plane showing safe zone `Re(s) > 1` and probe `s = σ + it` |
| `safe-half-plane` | `zone` | `290, 190, 250, 700` | Sage-tinted half-plane `Re(s) > 1` where `Σ n^{-s}` converges absolutely |
| `wall-re-1` | `barrier` | `275, 190, 30, 700` | Vermilion vertical barrier at `Re(s) = 1` |
| `bridge-zeta` | `flow` | `560, 480 -> 630, 480` | Brass summation bridge `ζ(s) = Σ_{n=1}^∞ n^{-s}` |
| `w-plane-panel` | `panel` | `630, 170, 610, 740` | Center w-plane showing partial-sum spiral converging to `ζ(s)` |
| `w-link-1` | `vector` | `740, 360, 220, 120` | First real unit vector `+1` in the `w`-plane |
| `w-link-2` | `vector` | `900, 380, 200, 200` | Second vector `+2^(-s)` bolted head-to-tail onto `+1` |
| `w-link-3` | `vector` | `880, 440, 200, 200` | Third vector `+3^(-s)` bolted head-to-tail onto `+2^(-s)` |
| `w-link-4` | `vector` | `860, 460, 180, 180` | Fourth vector `+4^(-s)` bolted head-to-tail onto `+3^(-s)` |
| `spiral-chain` | `flow` | `740, 310, 420, 460` | Curved spiral extension `n = 5..4000` continuing smoothly from `+4^(-s)` |
| `zeta-limit-dot` | `node` | `880, 460, 140, 140` | Exact `ζ(s)` limit target dot computed via Borwein acceleration |
| `w-zoom-loupe` | `panel` | `1290, 170, 560, 740` | Right optical magnifier loupe zoomed onto the spiral eye around `ζ(s)` |
| `w-zoom-chain` | `flow` | `1350, 290, 440, 440` | Magnified tail links (`n = 5..4000`) coiling into the glowing bullseye `ζ(s)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@s-side` | `s-plane-panel, safe-half-plane, wall-re-1` |
| `@w-first4` | `w-link-1, w-link-2, w-link-3, w-link-4` |
| `@w-side` | `w-plane-panel, @w-first4, spiral-chain, zeta-limit-dot` |
| `@w-loupe` | `w-zoom-loupe, w-zoom-chain` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · The Safe Half-Plane` | `fit(s-plane-panel, safe-half-plane, wall-re-1, pad=80)` | `@s-side` | `bridge-zeta` | `@hud, @w-side, @w-loupe` | `pulse(safe-half-plane); flow(bridge-zeta, #B07D2B, 2)` |
| `2` | `2 · Head-to-Tail Spiral` | `fit(w-plane-panel, @w-first4, spiral-chain, pad=76)` | `w-plane-panel, @w-first4, bridge-zeta` | `@s-side` | `@hud, spiral-chain, zeta-limit-dot, @w-loupe` | `flow(bridge-zeta, #B07D2B, 2); sweep(w-link-2, 0.01, 1.0, 0.25); sweep(w-link-3, 0.01, 1.0, 0.90); sweep(w-link-4, 0.01, 1.0, 1.55)` |
| `3` | `3 · Locking Onto ζ(s)` | `fit(w-plane-panel, @w-first4, spiral-chain, zeta-limit-dot, @w-loupe, pad=70)` | `@w-side, @w-loupe, bridge-zeta` | `@s-side` | `@hud` | `trace(spiral-chain, #1D4E89); trace(w-zoom-chain, #B07D2B); pulse(zeta-limit-dot)` |
| `4` | `4 · Explore Base ζ(s)` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `The Safe Harbor: $\operatorname{Re}(s) > 1$` | `$\operatorname{Re}(s) > 1$ \| $\zeta(s) = \sum_{n=1}^\infty n^{-s}$` | `ABSOLUTE CONVERGENCE :: \sum_{n=1}^{\infty} \lvert n^{-s} \rvert = \sum_{n=1}^{\infty} n^{-\sigma} < \infty \quad (\sigma > 1)` | `Every point $s = \sigma + it$ to the right of the vermilion wall $\operatorname{Re}(s) = 1$ sits inside a safe harbor. // Because $\sigma > 1$, Level 15's $p$-series test guarantees the total rope length $\sum n^{-\sigma}$ is finite—no matter how $t$ twists the links, the sum converges absolutely.` | `Cross the brass bridge to watch the spiral chain assemble in the $w$-plane.` |
| `2` | `First Four Atoms Bolt Together Head-to-Tail` | `$S_N(s) = \sum_{n=1}^N n^{-s}$ \| $N = 4000$` | `THE BASE ZETA SUM :: \zeta(s) = \sum_{n=1}^{\infty} \frac{1}{n^s} = 1 + \frac{1}{2^s} + \frac{1}{3^s} + \cdots` | `Watch the first four zeta atoms $+1$, $+2^{-s}$, $+3^{-s}$, and $+4^{-s}$ bolt together head-to-tail in the $w$-plane. // Because $\lvert 2^{-s} \rvert = 2^{-\sigma}$ is already much shorter than $1$, each successive link shrinks and bends clockwise, launching the outer rim of the convergent spiral.` | `Now extend the curved tail from link $4$ all the way to $N = 4000$.` |
| `3` | `The Spiral Tail Locks Onto Exact $\zeta(s)$` | `$\operatorname{Re}(s) > 1$ \| $\text{err} < 10^{-8}$` | `CONVERGENT LIMIT :: \zeta(s) = \lim_{N \to \infty} \sum_{n=1}^{N} n^{-s}` | `Extending the curved tail from $+4^{-s}$ through $N = 4000$ terms winds straight into the glowing brass bullseye $\zeta(s)$, verified independently to $< 10^{-8}$ accuracy. // You have just rebuilt the entire Prussian Blue half of Level 00's conformal fabric from first principles!` | `Steer $s$ across the safe half-plane yourself.` |
| `4` | `Interactive Base $\zeta(s)$ Observatory` | `$\sigma \in [1.15, 3.5]$ \| $t \in [0, 25]$` | `BASE FORM (Re(s) > 1) :: \zeta(s) = \sum_{n=1}^{\infty} n^{-s}` | `**Try this:** Pull $\sigma$ up to $3.5$ and watch the spiral collapse into a tiny blip right near $1$ (since $2^{-3.5}$ is tiny); then pull $\sigma$ down toward $1.15$ and watch the spiral swell dramatically wider. // **Notice:** as $\sigma$ approaches $1$, convergence slows to a crawl—warning us that trouble waits right on the vermilion wall.` | `We have reached the exact base sum from Level 00 Beat 1. Now let's do the forbidden thing: push $\sigma$ straight into the vermilion wall at $\operatorname{Re}(s) = 1$ in **Level 19**, and watch the spiral lose its grip.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$n^{-\sigma}$` | `Controls absolute convergence: $\sum n^{-\sigma} < \infty$ if and only if $\sigma > 1$.` |
| `2` | `$e^{-it\ln n}$` | `Twists the partial sums into a spiral whose center is $\zeta(\sigma + it)$.` |
