# Level 35 — Integration by Parts

Edit this file and save—Vite hot-reloads Level 35 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 35 // INTEGRATION BY PARTS (Γ(s+1) = s Γ(s))"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · STAIRCASE LAW"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub s to compare Γ(s+1) against s · Γ(s)"` |
| `ibp-left-panel` | `panel` | `70, 170, 820, 740` | Left comparison of pulse `t^s e^{-t}` (brass) vs `s · t^{s-1} e^{-t}` (blue) |
| `ibp-pulses` | `flow` | `130, 260, 700, 520` | Exact area-equal curves whose difference is a total derivative |
| `ibp-stairs-panel` | `panel` | `940, 170, 910, 740` | Right Gamma staircase climbing `Γ(s) → s·Γ(s) → s(s+1)·Γ(s)` |
| `ibp-step-arc` | `flow` | `1020, 260, 750, 520` | Forest Pine multiplicative leap arrow `× s` linking `s` to `s + 1` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@ibp` | `ibp-left-panel, ibp-pulses` |
| `@stairs` | `ibp-stairs-panel, ibp-step-arc` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Two Pulses With Identical Area` | `fit(@ibp, pad=74)` | `@ibp` | `-` | `@hud, @stairs` | `trace(ibp-pulses, #B07D2B)` |
| `2` | `2 · Boundary Term Vanishes at 0 and ∞` | `fit(@ibp, @stairs, pad=70)` | `@ibp, @stairs` | `-` | `@hud` | `trace(ibp-step-arc, #2D6A4F)` |
| `3` | `3 · Climbing the Factorial Staircase` | `fit(@stairs, pad=74)` | `@stairs` | `@ibp` | `@hud` | `trace(ibp-step-arc, #2D6A4F); pulse(ibp-stairs-panel)` |
| `4` | `4 · Explore the Recurrence Law` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Swap Derivative Between $t^s$ and $e^{-t}$` | `$\int u\,dv = [uv]_0^\infty - \int v\,du$` | `BY PARTS :: \int_{0}^{\infty} t^s e^{-t}\,dt = \left[-t^s e^{-t}\right]_{0}^{\infty} + s\int_{0}^{\infty} t^{s-1}e^{-t}\,dt` | `Take Euler's integral for $\Gamma(s+1) = \int_0^\infty t^s e^{-t}\,dt$ and apply **Integration by Parts** with $u = t^s$ and $dv = e^{-t}\,dt$. // Visually, the blue curve $s\,t^{s-1}e^{-t}$ sits further left while the brass curve $t^s e^{-t}$ sits further right—yet their shaded areas are **identical to every decimal place**!` | `Check why the boundary term $[-t^s e^{-t}]_0^\infty$ vanishes completely.` |
| `2` | `Pinned to Zero at Both Ends` | `$\Gamma(s+1) = s\,\Gamma(s)$` | `FUNCTIONAL RECURRENCE :: \Gamma(s + 1) = s\,\Gamma(s)` | `At $t = 0$, $t^s = 0$ (for $s > 0$); at $t \to \infty$, $e^{-t}$ crushes $t^s$ to zero. // With both boundary endpoints pinned to zero, the area swap becomes exact: **stepping forward by one unit** always multiplies $\Gamma(s)$ by $s$!` | `Start at $\Gamma(1) = 1$ and climb the integer staircase.` |
| `3` | `Why $\Gamma(n + 1) = n!$ at Every Integer` | `$\Gamma(1) = 1 \implies \Gamma(n+1) = n!$` | `FACTORIAL BRIDGE :: \Gamma(n+1) = n\cdot(n-1)\cdots 1\cdot\Gamma(1) = n!` | `Since $\Gamma(1) = \int_0^\infty e^{-t}\,dt = 1$, applying the staircase rule repeatedly yields $\Gamma(2) = 1!$, $\Gamma(3) = 2!$, $\Gamma(4) = 3!$, and in general $\Gamma(n+1) = n!$. // Even better: the exact same multiplier $\times s$ links fractional towers like $\tfrac{1}{2} \to \tfrac{3}{2} \to \tfrac{5}{2}$!` | `Slide $s$ across integers and half-integers to verify $\Gamma(s+1) = s\,\Gamma(s)$ live.` |
| `4` | `Interactive Recurrence & Area-Swap Lab` | `$s \in [0.5, 4.2]$` | `STAIRCASE LOCK :: \frac{\Gamma(s+1)}{\Gamma(s)} \equiv s` | `**Try this:** Slide $s$ to $1.50$ and watch the Forest Pine leap multiply $\Gamma(1.5) = \frac{1}{2}\sqrt{\pi} \approx 0.886$ by $1.5$ to hit $\Gamma(2.5) = \frac{3}{4}\sqrt{\pi} \approx 1.329$. // **Notice:** the signed difference curve between the two pulses integrates to exact zero—positive and negative lobes cancel identically.` | `What is the height of that half-integer anchor $\Gamma(\tfrac{1}{2})$? In **Level 36**, substituting $t = x^2$ connects $\Gamma$ straight back to our $\sqrt{\pi}$ **Gaussian bell**!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$\left[-t^s e^{-t}\right]_0^\infty$` | `Boundary term that vanishes identically at both $t = 0$ and $t = \infty$.` |
| `2` | `$s\,\Gamma(s)$` | `Exact multiplicative step that turns $\Gamma$ into the continuous factorial engine.` |
