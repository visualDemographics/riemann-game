# Level 20 — The $\eta(s)$ Sneak-Through

Edit this file and save—Vite hot-reloads Level 20 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 20 // THE η(s) SNEAK-THROUGH"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 2 · ENGINE E2 · CRITICAL STRIP"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub σ in (0.1, 1.5) and t inside the Critical Strip"` |
| `strip-map` | `panel` | `70, 170, 490, 740` | Left s-plane highlighting the unlocked Critical Strip `0 < σ < 1` |
| `pole-s1` | `node` | `320, 505, 70, 70` | Vermilion simple pole marker at `s = 1` where `(1 - 2^{1-s}) = 0` |
| `eta-bridge` | `flow` | `560, 480 -> 630, 480` | Brass algebraic bridge `ζ(s) = η(s) / (1 - 2^{1-s})` |
| `eta-w-panel` | `panel` | `630, 170, 610, 740` | Center w-plane showing alternating chain `η(s)` and exact `ζ(s)` |
| `eta-link-1` | `vector` | `740, 360, 220, 120` | First odd term `+1` |
| `eta-link-2` | `vector` | `860, 380, 200, 200` | Second even term `-2^(-s)` flipped by `180°` |
| `eta-link-3` | `vector` | `820, 420, 200, 200` | Third odd term `+3^(-s)` |
| `eta-link-4` | `vector` | `820, 440, 180, 180` | Fourth even term `-4^(-s)` flipped by `180°` |
| `eta-spiral` | `flow` | `740, 300, 420, 460` | Forest Pine alternating partial-sum tail (`n = 5..4000`) converging for `σ > 0` |
| `eta-target` | `node` | `880, 460, 140, 140` | Exact `η(s)` limit bullseye (lands at `0` on the first non-trivial zero!) |
| `eta-zoom-loupe` | `panel` | `1290, 170, 560, 740` | Right optical magnifier loupe centered on exact `η(s)` |
| `eta-zoom-chain` | `flow` | `1350, 290, 440, 440` | Magnified alternating tail (`n = 5..4000`) zig-zagging straight into `η(s)` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@strip` | `strip-map, pole-s1` |
| `@eta-first4` | `eta-link-1, eta-link-2, eta-link-3, eta-link-4` |
| `@etaview` | `eta-w-panel, @eta-first4, eta-spiral, eta-target` |
| `@eta-loupe` | `eta-zoom-loupe, eta-zoom-chain` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Flip Even Signs to η(s)` | `fit(eta-w-panel, @eta-first4, eta-spiral, eta-target, pad=70)` | `@etaview, eta-bridge` | `@strip` | `@hud, @eta-loupe` | `flow(eta-bridge, #B07D2B, 2); sweep(eta-link-2, 0.01, 1.0, 0.2); sweep(eta-link-3, 0.01, 1.0, 0.75); sweep(eta-link-4, 0.01, 1.0, 1.3); trace(eta-spiral, #2D6A4F, 1.95)` |
| `2` | `2 · Divide by (1 - 2^{1-s})` | `fit(@strip, eta-bridge, pad=80)` | `@strip, eta-bridge` | `eta-w-panel, eta-spiral, eta-target` | `@hud, @eta-first4, @eta-loupe` | `flow(eta-bridge, #B07D2B, 2); pulse(pole-s1)` |
| `3` | `3 · Magnify First Zero in Strip` | `fit(@eta-loupe, eta-target, pad=72)` | `eta-target, @eta-loupe` | `@strip, eta-w-panel, eta-spiral` | `@hud, @eta-first4, eta-bridge` | `trace(eta-zoom-chain, #2D6A4F, 0.25); pulse(eta-target)` |
| `4` | `4 · Explore 0 < σ < 1` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Alternating Signs Survive All the Way to $\sigma > 0$` | `$\eta(s) = \sum_{n=1}^\infty \frac{(-1)^{n-1}}{n^s}$` | `DIRICHLET ETA SERIES :: \eta(s) = \sum_{n=1}^{\infty} \frac{(-1)^{n-1}}{n^s}, \quad \operatorname{Re}(s) > 0` | `Remember how flipping every even sign rescued the harmonic series in Level 16? // Do the exact same thing to $\zeta(s)$: the alternating sibling $\eta(s) = 1 - 2^{-s} + 3^{-s} - 4^{-s} + \cdots$ turns every even link $180^\circ$ backward so consecutive terms cancel, converging cleanly all the way down to $\operatorname{Re}(s) > 0$!` | `Now link $\eta(s)$ back to $\zeta(s)$ with one breathtaking line of algebra.` |
| `2` | `One Line of Algebra Smuggles $\zeta(s)$ Through` | `$\zeta(s) = \frac{\eta(s)}{1 - 2^{1-s}}$` | `CRITICAL STRIP BRIDGE :: \zeta(s) = \frac{\eta(s)}{1 - 2^{1-s}} \quad (0 < \operatorname{Re}(s) < 1)` | `Subtract twice the even terms from $\zeta(s)$ and you immediately get $\eta(s) = (1 - 2^{1-s})\zeta(s)$. // Now simply divide by $(1 - 2^{1-s})$: suddenly $\zeta(s)$ comes alive across the entire strip $0 < \operatorname{Re}(s) < 1$, while exposing the lone simple pole where $2^{1-s} = 1$ at $s = 1$.` | `Zoom into the magnifier to inspect our very first contact with the Critical Strip.` |
| `3` | `First Contact With the Critical Strip—and Its First Zero!` | `$0 < \operatorname{Re}(s) < 1$` | `FIRST BREACH :: \operatorname{Re}(s) = 1 \;\longrightarrow\; 0 < \operatorname{Re}(s) < 1` | `We have officially crossed the $\operatorname{Re}(s) = 1$ wall into the **Critical Strip** $0 < \sigma < 1$—the narrow canyon where every single non-trivial zero of $\zeta(s)$ lives. // Inside the magnifier at $s = 0.50 + 14.1347i$, watch the alternating tail lock dead-center onto the origin: $\eta(s) = \zeta(s) = 0$!` | `Explore the Critical Strip live—drag $\sigma$ and $t$ off the zero to see it wake up.` |
| `4` | `Interactive Critical Strip Lab` | `$\sigma \in [0.20, 1.50]$ \| $t \in [1, 22]$` | `EXTENDED FORMULA :: \zeta(s) = \frac{1}{1 - 2^{1-s}}\sum_{n=1}^{\infty}\frac{(-1)^{n-1}}{n^s}` | `**Try this:** Look at the default readout at $\sigma = 0.50, t = 14.13$—both $\eta(s)$ and $\zeta(s)$ vanish to $0.000$ at the **very first non-trivial zero** of $\zeta(s)$, then slide $t$ toward $21.02$ to hunt the second zero! // **Notice:** $\eta(s)$ lets us peek into the Critical Strip, yet it still stalls at $\operatorname{Re}(s) = 0$.` | `The alternating $\eta(s)$ trick breached $\operatorname{Re}(s) = 1$ into the Critical Strip, **yet it still stalls at** $\operatorname{Re}(s) = 0$—nowhere near the full $\sin$ & $\Gamma$ functional equation from Level 00. To cross $\operatorname{Re}(s) = 0$ and unlock the entire complex plane, **World 3** builds conformal complex calculus and **World 4** builds $\Gamma(s)$.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$\eta(s)$` | `Alternating Dirichlet series converging for all $\operatorname{Re}(s) > 0$.` |
| `2` | `$1 - 2^{1-s}$` | `Even-term multiplier whose zero at $s = 1$ creates the simple pole of $\zeta(s)$.` |
