# Level 20 — The $\eta(s)$ Sneak-Through

Edit this file and save—Vite hot-reloads Level 20 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 20 // THE η(s) SNEAK-THROUGH"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E2 · CRITICAL STRIP"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub σ in (0.1, 1.5) and t inside the Critical Strip"` |
| `strip-map` | `panel` | `110, 170, 760, 740` | Left s-plane highlighting the unlocked Critical Strip `0 < σ < 1` |
| `pole-s1` | `node` | `460, 505, 70, 70` | Vermilion simple pole marker at `s = 1` where `(1 - 2^{1-s}) = 0` |
| `eta-bridge` | `flow` | `870, 480 -> 1050, 480` | Brass algebraic bridge `ζ(s) = η(s) / (1 - 2^{1-s})` |
| `eta-w-panel` | `panel` | `1050, 170, 760, 740` | Right w-plane showing alternating spiral `η(s)` and exact `ζ(s)` |
| `eta-spiral` | `flow` | `1160, 260, 540, 560` | Forest Pine alternating partial-sum spiral `Σ (-1)^{n-1} n^{-s}` converging for `σ > 0` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@strip` | `strip-map, pole-s1` |
| `@etaview` | `eta-w-panel, eta-spiral` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Flip Even Signs to η(s)` | `fit(@etaview, eta-bridge, pad=80)` | `@etaview, eta-bridge` | `@strip` | `@hud` | `flow(eta-bridge, #B07D2B, 2); trace(eta-spiral, #2D6A4F)` |
| `2` | `2 · Divide by (1 - 2^{1-s})` | `fit(@strip, eta-bridge, pad=80)` | `@strip, eta-bridge` | `@etaview` | `@hud` | `pulse(pole-s1)` |
| `3` | `3 · Critical Strip Unlocked` | `fit(@strip, @etaview, eta-bridge, pad=76)` | `@strip, @etaview, eta-bridge` | `-` | `@hud` | `pulse(strip-map, eta-spiral)` |
| `4` | `4 · Explore 0 < σ < 1` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Alternating Signs Survive All the Way to $\sigma > 0$` | `$\eta(s) = \sum_{n=1}^\infty \frac{(-1)^{n-1}}{n^s}$` | `DIRICHLET ETA SERIES :: \eta(s) = \sum_{n=1}^{\infty} \frac{(-1)^{n-1}}{n^s}, \quad \operatorname{Re}(s) > 0` | `Remember how flipping every even sign rescued the harmonic series in Level 16? // Do the exact same thing to $\zeta(s)$: the alternating sibling $\eta(s) = 1 - 2^{-s} + 3^{-s} - 4^{-s} + \cdots$ converges cleanly all the way down to $\operatorname{Re}(s) > 0$!` | `Now link $\eta(s)$ back to $\zeta(s)$ with one breathtaking line of algebra.` |
| `2` | `One Line of Algebra Smuggles $\zeta(s)$ Through` | `$\zeta(s) = \frac{\eta(s)}{1 - 2^{1-s}}$` | `CRITICAL STRIP BRIDGE :: \zeta(s) = \frac{\eta(s)}{1 - 2^{1-s}} \quad (0 < \operatorname{Re}(s) < 1)` | `Subtract twice the even terms from $\zeta(s)$ and you get $\eta(s) = (1 - 2^{1-s})\zeta(s)$. // Now simply divide by $(1 - 2^{1-s})$: suddenly $\zeta(s)$ comes alive across the entire strip $0 < \operatorname{Re}(s) < 1$, exposing the lone pole where $2^{1-s} = 1$ at $s = 1$.` | `Look at where you are standing now: inside the Critical Strip.` |
| `3` | `First Contact With the Critical Strip` | `$0 < \operatorname{Re}(s) < 1$` | `FIRST BREACH :: \operatorname{Re}(s) = 1 \;\longrightarrow\; 0 < \operatorname{Re}(s) < 1` | `We have officially crossed the $\operatorname{Re}(s) = 1$ wall into the **Critical Strip** $0 < \sigma < 1$—the narrow canyon where every single non-trivial zero of $\zeta(s)$ lives.` | `Explore the Critical Strip live—even try setting $\sigma = 0.50, t = 14.13$!` |
| `4` | `Interactive Critical Strip Lab` | `$\sigma \in [0.20, 1.50]$ \| $t \in [1, 22]$` | `EXTENDED FORMULA :: \zeta(s) = \frac{1}{1 - 2^{1-s}}\sum_{n=1}^{\infty}\frac{(-1)^{n-1}}{n^s}` | `**Try this:** Look at the default readout right now at $\sigma = 0.50, t = 14.13$—both $\eta(s)$ and $\zeta(s)$ collapse to $0.000$! You are staring at the **very first non-trivial zero** of the Riemann zeta function.` | `The alternating $\eta(s)$ trick breached $\operatorname{Re}(s) = 1$ into the Critical Strip, **yet it still stalls at** $\operatorname{Re}(s) = 0$—nowhere near the full $\sin$ & $\Gamma$ functional equation from Level 00. To cross $\operatorname{Re}(s) = 0$ and unlock the entire complex plane, **World 3** builds conformal complex calculus and **World 4** builds $\Gamma(s)$.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$\eta(s)$` | `Alternating Dirichlet series converging for all $\operatorname{Re}(s) > 0$.` |
| `2` | `$1 - 2^{1-s}$` | `Even-term multiplier whose zero at $s = 1$ creates the simple pole of $\zeta(s)$.` |
