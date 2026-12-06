# Level 40 — Legendre Duplication

Edit this file and save—Vite hot-reloads Level 40 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 40 // LEGENDRE DUPLICATION (WORLD 4 FINALE)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · FUNCTIONAL BRIDGE"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub s to verify Legendre Duplication & the sin·Γ bridge"` |
| `dup-fold-panel` | `panel` | `70, 170, 820, 740` | Left symmetric fold of `u(1-u)` at `u = ½` proving `B(s, s) = 2^{1-2s} B(s, ½)` |
| `dup-fold-curve` | `flow` | `130, 260, 700, 520` | Symmetric Beta arch `[u(1-u)]^{s-1}` folded cleanly across `u = ½` |
| `dup-lock-panel` | `panel` | `940, 170, 910, 740` | Right live parity lock `Γ(s/2)Γ((s+1)/2) = 2^{1-s} √π Γ(s)` + Riemann sin·Γ preview |
| `dup-parity-bars` | `zone` | `1020, 280, 750, 480` | Exact side-by-side comparison bars locking LHS and RHS to machine precision |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@dfold` | `dup-fold-panel, dup-fold-curve` |
| `@dlock` | `dup-lock-panel, dup-parity-bars` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Fold the Symmetric Arch at u = ½` | `fit(@dfold, pad=74)` | `@dfold` | `-` | `@hud, @dlock` | `trace(dup-fold-curve, #1D4E89)` |
| `2` | `2 · B(s,s) = 2^(1-2s) B(s, ½)` | `fit(@dfold, @dlock, pad=70)` | `@dfold, @dlock` | `-` | `@hud` | `grow(dup-parity-bars, bottom)` |
| `3` | `3 · Duplication + Reflection = Riemann's sin·Γ` | `fit(@dlock, pad=74)` | `@dlock` | `@dfold` | `@hud` | `pulse(dup-parity-bars)` |
| `4` | `4 · Explore Legendre Duplication` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Fold the Symmetric Beta Arch $B(s, s)$ in Half` | `$u(1-u) = \frac{1 - v^2}{4}$` | `SYMMETRIC FOLD :: B(s, s) = \int_{0}^{1} [u(1-u)]^{s-1}\,du = 2^{1-2s}\int_{0}^{1} (1-w)^{s-1}w^{-1/2}\,dw` | `Look at the symmetric arch $B(s, s) = \int_0^1 [u(1-u)]^{s-1}\,du$: because it is perfectly symmetric around $u = \tfrac{1}{2}$, folding it in half via $v = 2u - 1$ and $w = v^2$ turns $u(1-u)$ into $\frac{1-w}{4}$! // Out pops a pure power of two $2^{1-2s}$ multiplying the half-integer Beta integral $B(s, \tfrac{1}{2})$!` | `Rewrite both Beta integrals in terms of $\Gamma$ to unlock Legendre's Duplication Formula.` |
| `2` | `Legendre's Duplication Formula` | `$\Gamma(s/2)\Gamma((s+1)/2) = 2^{1-s}\sqrt{\pi}\,\Gamma(s)$` | `DUPLICATION LAW :: \Gamma\!\left(\frac{s}{2}\right)\Gamma\!\left(\frac{s+1}{2}\right) = 2^{1-s}\sqrt{\pi}\,\Gamma(s)` | `Expanding the folded identity $B(\tfrac{s}{2}, \tfrac{s}{2}) = 2^{1-s} B(\tfrac{s}{2}, \tfrac{1}{2})$ through Level 38's Beta–Gamma bridge and substituting $\Gamma(\tfrac{1}{2}) = \sqrt{\pi}$ yields **Legendre's Duplication Formula**. // Geometrically, it splits any single Gamma value $\Gamma(s)$ cleanly into its two half-step partners $\Gamma(\tfrac{s}{2})$ and $\Gamma(\tfrac{s+1}{2})$!` | `Combine Duplication with Level 39's Reflection to see Riemann's $\sin$ & $\Gamma$ factor appear.` |
| `3` | `The $\sin$ & $\Gamma$ Half of Riemann's Equation Is Built!` | `$\frac{\Gamma((1-s)/2)}{\Gamma(s/2)} = \dots$` | `RIEMANN BRIDGE :: \pi^{-s/2}\Gamma\!\left(\frac{s}{2}\right) \;\longleftrightarrow\; 2^s\pi^{s-1}\sin\!\left(\frac{\pi s}{2}\right)\Gamma(1-s)` | `When you combine **Euler's Reflection** (Level 39) with **Legendre Duplication** (Level 40), the symmetric ratio $\Gamma(\tfrac{1-s}{2}) / \Gamma(\tfrac{s}{2})$ transforms directly into $2^s \pi^{s-1} \sin(\tfrac{\pi s}{2}) \Gamma(1-s)$! // From a simple Galton board of bouncing marbles, we have now derived every single $\Gamma$ and $\sin$ piece of Riemann's functional equation.` | `Scrub $s$ live to verify both Legendre Duplication and the Riemann $\sin\cdot\Gamma$ bridge.` |
| `4` | `Interactive Legendre Duplication Observatory` | `$s \in [0.4, 5.0]$` | `WORLD 4 COMPLETE :: \Gamma\!\left(\frac{s}{2}\right)\Gamma\!\left(\frac{s+1}{2}\right) \equiv 2^{1-s}\sqrt{\pi}\,\Gamma(s)` | `**Try this:** Slide $s$ across $1.0, 2.0, 3.5, 5.0$ and watch the left-hand and right-hand parity bars match to $10^{-11}$ while the symmetric arch $u(1-u)$ sharpens around $u = \tfrac{1}{2}$. // **World 4 Complete:** our $\Gamma(s)$ and $\sin(\pi s/2)$ machinery is 100% built from first principles!` | `Only one mysterious partner remains to prove Riemann's functional equation: **Jacobi's theta mirror** $\theta(1/t) = \sqrt{t}\,\theta(t)$. In **World 5 (Level 41)**, we start with waves adding up on a metal ring!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$2^{1-s}\sqrt{\pi}$` | `Exact scale bridge born from folding $u(1-u) = (1-w)/4$ and $\Gamma(1/2) = \sqrt{\pi}$.` |
| `2` | `$\Gamma(s/2)\,\Gamma((s+1)/2)$` | `Half-step Gamma pair that connects symmetric $\xi(s)$ to Riemann's asymmetric functional equation.` |
