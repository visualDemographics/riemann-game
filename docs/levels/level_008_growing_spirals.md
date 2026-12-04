# Level 08 — Growing Spirals ($e^{\sigma + it}$)

Edit this file and save—Vite hot-reloads Level 08 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 08 // GROWING SPIRALS (e^{σ+it})"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · LOG SPIRAL"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub σ (growth) and t (spin) independently"` |
| `spiral-plane` | `frame` | `520, 170, 880, 740` | Complex w-plane axes and unit reference circle |
| `growth-ring` | `frame` | `720, 300, 480, 480` | Forest Pine circle of radius `e^σ` controlled solely by `σ` |
| `spiral-locus` | `flow` | `620, 200, 680, 680` | Burnished Brass logarithmic spiral traced as `t` and `σ` vary |
| `spiral-phasor` | `vector` | `960, 330, 240, 210` | Prussian Blue rotating phasor `e^{σ+it}` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@spiral` | `growth-ring, spiral-locus, spiral-phasor` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Real σ Sets Radius e^σ` | `fit(spiral-plane, growth-ring, pad=80)` | `spiral-plane, growth-ring, spiral-phasor` | `-` | `@hud, spiral-locus` | `sweep(spiral-phasor, 0.4, 1.0)` |
| `2` | `2 · Imaginary t Spins e^{it}` | `fit(growth-ring, spiral-locus, spiral-phasor, pad=80)` | `spiral-plane, @spiral` | `-` | `@hud` | `trace(spiral-locus, #B07D2B, spiral-phasor)` |
| `3` | `3 · Two Controls Split Cleanly` | `fit(spiral-plane, @spiral, pad=76)` | `spiral-plane, @spiral` | `-` | `@hud` | `trace(spiral-locus, #B07D2B, spiral-phasor)` |
| `4` | `4 · Explore Growing Spirals` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `One Exponent Law Splits Growth From Spin` | `$e^{\sigma + it} = e^\sigma \cdot e^{it}$` | `EXPONENT SPLIT :: e^{\sigma + it} = e^\sigma \cdot e^{it}` | `What happens when you feed a full complex number $s = \sigma + it$ into the exponential $e^s$? // Because adding exponents multiplies their outputs, $e^{\sigma + it}$ snaps cleanly into two completely independent controls: a positive real stretch $e^\sigma$ and a pure unit rotation $e^{it}$.` | `Now let both controls act together and watch the arrow trace a spiral.` |
| `2` | `Positive $\sigma$ Spirals Out; Negative $\sigma$ Spirals In` | `$\lvert e^{\sigma+it} \rvert = e^\sigma$` | `SPIRAL RADIUS :: \lvert e^{\sigma + it} \rvert = e^\sigma \begin{cases} > 1 & \sigma > 0 \\ < 1 & \sigma < 0 \end{cases}` | `Watch the blue arrow ride the golden curve as $t$ advances. // Whenever $\sigma > 0$, every turn pushes the tip exponentially outward like a nautilus shell; flip $\sigma < 0$ and the exact same spin coils tightly inward toward zero like water spiraling down a drain.` | `Look closely at how cleanly the two knobs separate.` |
| `3` | `Two Independent Knobs: Radius and Angle` | `$\theta = t \text{ rad}$` | `POLAR EXPONENTIAL :: e^{\sigma + it} = e^\sigma(\cos t + i\sin t)` | `No matter how wildly the arrow winds around the origin, the underlying rule stays remarkably simple: $\sigma$ controls **size**, and $t$ controls **angle** with zero cross-talk. // Every single complex power inside Riemann's zeta function obeys this exact orthogonal split between real decay and pure rotation.` | `Take both knobs in hand and sculpt the spiral yourself.` |
| `4` | `Interactive Spiral Lab` | `$\sigma \in [-0.8, 0.8]$ \| $t \in [0, 16]$` | `GROWTH-ROTATION SPLIT :: e^s = e^{\operatorname{Re}(s)} \cdot e^{i\operatorname{Im}(s)}` | `**Try this:** First set $\sigma = 0$ and drag $t$ to watch a pure circle, then nudge $\sigma$ positive to spiral outward and negative to watch the arrow collapse inward as $t$ climbs. // **Notice:** changing $\sigma$ never changes the compass heading, and changing $t$ alone never alters the growth rate—they are clean, decoupled controls.` | `We now know how $e^s$ behaves—but Riemann's sum doesn't use base $e$; it uses integers $2^s$, $3^s$, $4^s$, and $n^{-s}$! In **Level 09**, we see how changing the base simply changes the spin speed.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `1` | `$e^\sigma$` | `Pure radial scaling: grows exponentially for $\sigma > 0$ and decays toward $0$ for $\sigma < 0$.` |
| `1` | `$e^{it}$` | `Pure unit-circle spin: rotates counterclockwise by $t$ radians without changing length.` |
