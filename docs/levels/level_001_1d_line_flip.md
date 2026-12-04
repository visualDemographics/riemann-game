# Level 01 — The 1D Line & 180° Flip

Edit this file and save—Vite hot-reloads Level 01 in the browser immediately.
Tip: Press **`I`** in the browser to toggle the on-stage **Object ID Inspector** (hover any element to see its ID, click to copy).

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 01 // THE 1D LINE & 180° FLIP"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · PHASOR"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Drag the real multiplier k across [-2, 2]"` |
| `real-axis` | `axis` | `160, 500, 1600, 80` | Horizontal real number line from `-3` to `+3` with tick marks and `0` pivot |
| `unit-vector` | `vector` | `960, 470, 260, 70` | Cyan positive arrow from `0` to `+1` (`+1`) |
| `flip-arc` | `flow` | `700, 270, 520, 270` | Brass semicircular `180°` swing arc from `+1` over the top to `-1` |
| `flipped-vector` | `vector` | `700, 470, 260, 70` | Terracotta reflected arrow from `0` to `-1` (`-1`) |
| `scale-readout` | `panel` | `1320, 220, 460, 180` | Live multiplier readout card showing `k · 1` and angle `θ` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@vectors` | `unit-vector, flipped-vector` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · The Real Line` | `fit(real-axis, unit-vector, pad=90)` | `real-axis, unit-vector` | `-` | `@hud, flip-arc, flipped-vector, scale-readout` | `sweep(unit-vector, 0.2, 1.0)` |
| `2` | `2 · Multiply by -1` | `fit(unit-vector, flip-arc, flipped-vector, pad=85)` | `unit-vector, flip-arc` | `real-axis` | `@hud, flipped-vector, scale-readout` | `spin(unit-vector, -180, 1); trace(flip-arc, #B07D2B); flow(flip-arc, #B07D2B, 2)` |
| `3` | `3 · Continuous Scaling` | `fit(real-axis, scale-readout, pad=80)` | `real-axis, unit-vector, scale-readout` | `flip-arc` | `@hud, flipped-vector` | `sweep(unit-vector, 1.0, 2.0); pulse(scale-readout)` |
| `4` | `4 · Explore Full Frame` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Picture a Number as an Arrow, Not a Dot` | `$z = +1$ \| $\theta = 0^\circ$ \| $\lvert z \rvert = 1$` | `THE UNIT ARROW :: z = +1 \cdot e^{i\cdot 0}` | `To understand how $\zeta(s)$ twists space, stop thinking of numbers as static beads glued onto a ruler. Picture $+1$ as a taut arrow pinned at zero, pointing straight East with length $1$. // Once a number is an arrow, every operation in arithmetic—adding, scaling, and flipping—becomes a physical motion you can see with your own eyes.` | `Watch what multiplication by $-1$ really does to this arrow.` |
| `2` | `Multiplying by $-1$ Is a $180^\circ$ Swing` | `$(-1) \cdot 1 = -1$ \| $\Delta\theta = 180^\circ$` | `HALF-TURN REFLECTION :: (-1) \cdot z = e^{i\pi} z` | `In school you were told to memorize $(-1)\times(-1) = +1$ as a dry algebraic rule. Watch the motion instead: multiplying by $-1$ grabs the arrow and swings it a full $180^\circ$ around zero. // Apply that swing twice and you have turned $360^\circ$—landing right back on $+1$ with zero mystery left.` | `Now watch what happens when we multiply by a positive number like $2$ instead of $-1$.` |
| `3` | `Positive Stretches; Negative Flips` | `$k = 2 \implies 2 \cdot 1 = 2$ \| $\lvert k \cdot 1 \rvert = \lvert k \rvert$` | `SCALING & FLIPPING :: z = k \cdot 1, \quad \arg(k) \in \{0, \pi\}` | `Multiplying $+1$ by $k = 2$ leaves the heading locked East at $0^\circ$ and stretches the arrow straight onto $+2$. // On the 1D real line, every multiplier $k$ has just two distinct jobs: its magnitude $\lvert k \rvert$ scales the arrow's length, while its sign decides whether to keep heading $0^\circ$ or flip $180^\circ$.` | `Grab the slider and drag $k$ through zero yourself.` |
| `4` | `Interactive Line Explorer` | `$z = k \cdot 1$ \| $\operatorname{Re}(z) = k$` | `1D LINE ACTION :: k \cdot 1 = \lvert k \rvert e^{i\pi \mathbf{1}_{k<0}}` | `**Try this:** Slide $k$ smoothly from $+2$ down through $0$ to $-2$, watching how the arrow shrinks continuously to a point and then re-emerges pointing West. // **Notice why this matters:** on a 1D line, direction can only jump abruptly by $180^\circ$—there is no smooth half-way rotation yet, which is why the real line alone can never solve $x^2 = -1$.` | `That sudden $180^\circ$ jump raises a mischievous question: what if we didn't jump all the way to $-1$, but **stopped halfway through the turn**? In **Level 02**, a $90^\circ$ half-flip invents the imaginary unit $i$.` |
