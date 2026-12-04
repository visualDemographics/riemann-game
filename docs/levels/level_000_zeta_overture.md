# Level 00 — Conformal $\zeta(s)$ & Analytic Continuation

Edit this file and save—Vite hot-reloads Level 00 in the browser immediately.
Tip: Press **`I`** in the browser to toggle the on-stage **Object ID Inspector** (hover any element to see its ID, click to copy).

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 860, 62` | Top-left title `"LEVEL 00 // CONFORMAL ζ(s) & ANALYTIC CONTINUATION"` |
| `hud-badge` | `hud` | `1450, 28, 410, 56` | Top-right badge `"OVERTURE · BASE FORM → sin & Γ"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Sweep σ_min leftward across Re(s) = 1 to extend the conformal map"` |
| `s-grid-base` | `panel` | `100, 170, 740, 740` | Left s-plane coordinate grid in the convergent base-form region `Re(s) > 1` |
| `wall-re-1` | `barrier` | `460, 190, 32, 700` | Terracotta divergence barrier at `Re(s) = 1` where `Σ n^{-s}` breaks down |
| `s-grid-continued` | `zone` | `130, 190, 330, 700` | Amber-tinted extended grid `Re(s) < 1` unlocked by analytic continuation |
| `bridge-functional` | `flow` | `840, 480 -> 1080, 480` | Brass transformation bridge from `Σ n^{-s}` to `2^s π^{s-1} sin(πs/2) Γ(1-s) ζ(1-s)` |
| `w-plane-frame` | `panel` | `1080, 170, 740, 740` | Right w-plane stage hosting the conformal image of `ζ(s)` |
| `w-conformal-base` | `flow` | `1160, 250, 580, 580` | Cyan conformal mesh of `w = ζ(s)` computed from `Re(s) > 1` |
| `w-conformal-continued` | `flow` | `1140, 230, 620, 620` | Brass analytically continued conformal mesh extending seamlessly into `Re(s) < 1` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@base` | `s-grid-base, w-plane-frame, w-conformal-base` |
| `@continuation` | `s-grid-continued, bridge-functional, w-conformal-continued` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Base Form Re(s) > 1` | `fit(s-grid-base, w-plane-frame, w-conformal-base, pad=76)` | `@base` | `wall-re-1` | `@hud, @continuation` | `trace(w-conformal-base, #1D4E89)` |
| `2` | `2 · The Re(s) = 1 Wall` | `fit(s-grid-base, wall-re-1, pad=80)` | `s-grid-base, wall-re-1` | `w-plane-frame, w-conformal-base` | `@hud, @continuation` | `pulse(wall-re-1)` |
| `3` | `3 · Base → sin & Γ Continuation` | `fit(s-grid-continued, bridge-functional, w-conformal-continued, pad=76)` | `@continuation, w-plane-frame, wall-re-1` | `s-grid-base, w-conformal-base` | `@hud` | `flow(bridge-functional, #B07D2B, 3); trace(w-conformal-continued, #B07D2B)` |
| `4` | `4 · Explore Conformal Map` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `A Simple Sum That Weaves a Conformal Fabric` | `$\zeta(s) = \sum_{n=1}^\infty n^{-s}$ \| $\operatorname{Re}(s) > 1$` | `THE BASE FORM (Re(s) > 1) :: \zeta(s) = \sum_{n=1}^{\infty} \frac{1}{n^s}` | `Take the simplest infinite sum imaginable: add $\frac{1}{1^s} + \frac{1}{2^s} + \frac{1}{3^s} + \cdots$ for every complex number $s$ to the right of $1$. // Look at what it does to a flat square grid on the left: it bends the entire sheet into a luminous, swirling fabric on the right—yet every single $90^\circ$ corner remains a perfect right angle.` | `Now push that blue grid leftward toward $\operatorname{Re}(s) = 1$, and watch what happens when the sum runs out of fuel.` |
| `2` | `The Formula Breaks—Not the Landscape` | `$\operatorname{Re}(s) = 1$ \| $\text{Pole at } s = 1$` | `THE DIVERGENCE WALL :: \sum_{n=1}^{\infty} \frac{1}{n^1} = 1 + \frac{1}{2} + \frac{1}{3} + \cdots = \infty` | `The moment the grid touches the vermilion line $\operatorname{Re}(s) = 1$, our trusty sum explodes. The terms no longer shrink fast enough, and the formula simply stops making sense. // Yet stare at the $w$-plane on the right: the smooth blue curves aren't ending at a cliff—they are begging to keep flowing.` | `If the landscape doesn't stop at $\operatorname{Re}(s) = 1$, what formula unlocks the hidden brass half of the universe?` |
| `3` | `A Seemingly Alien Formula Unlocks the Rest of Space` | `$\sin(\pi s/2)$ \| $\Gamma(1-s)$ \| $\zeta(1-s)$` | `RIEMANN'S FUNCTIONAL EQUATION :: \zeta(s) = 2^s \pi^{s-1} \sin\!\left(\frac{\pi s}{2}\right) \Gamma(1-s)\,\zeta(1-s)` | `In 1859, Bernhard Riemann uncovered an astonishing mirror identity. Out of nowhere, sines, powers of $\pi$, and the Gamma function $\Gamma(1-s)$ appear together—and stitch the brass grid seamlessly across the entire complex plane. // Not a single seam, kink, or corner is broken.` | `Now take the controls yourself and sweep the continuation across the wall.` |
| `4` | `Sweep the Conformal Continuation Live` | `$\text{L01} \to \text{L60}$ \| $\text{Verified } \zeta(s)$` | `TWO FACES OF ONE FUNCTION :: \sum_{n=1}^{\infty} n^{-s} \;\longleftrightarrow\; 2^s\pi^{s-1}\sin\!\left(\frac{\pi s}{2}\right)\Gamma(1-s)\zeta(1-s)` | `**Try this:** Drag $\sigma_{\min}$ slowly leftward past $\operatorname{Re}(s) = 1$ and watch the brass fabric unroll seamlessly across the left half-plane, then raise $t_{\text{base}}$ to see the higher spirals tighten. // **Notice why this matters:** even though the base sum dies at the vermilion wall, the underlying conformal landscape continues without a single kink—our entire 100-level quest is to understand why these two alien formulas lock onto the exact same crystal.` | `The base sum $\zeta(s) = \sum_{n=1}^\infty n^{-s}$ and Riemann's formula $2^s\pi^{s-1}\sin\!\left(\frac{\pi s}{2}\right)\Gamma(1-s)\zeta(1-s)$ look like they belong to two different universes—yet on $\operatorname{Re}(s) > 1$ they produce the exact same numbers. **How is it that the base form and this seemingly much more complex form are the exact same function?** That is what we will uncover across this 100-level journey—starting in Level 01 with a single 1D flip.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$\sin(\pi s/2)$` | `Oscillating trigonometric factor whose zeros at negative even integers $s = -2, -4, -6, \dots$ create the trivial zeros of $\zeta(s)$.` |
| `3` | `$\Gamma(1-s)$` | `Continuous factorial extension whose poles at positive integers cancel or balance the reflection.` |
| `3` | `$\zeta(1-s)$` | `Reflects any point $s$ with $\operatorname{Re}(s) < 0$ back into the convergent region $\operatorname{Re}(1-s) > 1$.` |
