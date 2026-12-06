# Level 23 — The Amplitwist

Edit this file and save—Vite hot-reloads Level 23 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 23 // THE AMPLITWIST (SCALE & ROTATE)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · LOCAL LINEARITY"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Move z₀ to inspect scale |2z₀| and twist arg(2z₀)"` |
| `z-amp-panel` | `panel` | `70, 170, 490, 740` | Left `z`-plane hosting a tiny square neighborhood around `z₀` |
| `z-micro-sq` | `zone` | `250, 400, 90, 90` | Tiny input square around `z₀` |
| `amp-bridge` | `flow` | `560, 490 -> 630, 490` | Brass derivative multiplier `× f'(z₀)` |
| `w-amp-panel` | `panel` | `630, 170, 610, 740` | Center `w = z²` plane showing the mapped tiny square |
| `w-micro-sq` | `zone` | `850, 390, 160, 160` | Mapped square centered at `w₀ = z₀²` |
| `amp-loupe` | `panel` | `1290, 170, 560, 740` | Right Amplitwist Magnifier Loupe |
| `amp-loupe-sq` | `flow` | `1410, 350, 320, 320` | Zoomed comparison of input square vs. scaled & rotated output square |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@zamp` | `z-amp-panel, z-micro-sq` |
| `@wamp` | `w-amp-panel, w-micro-sq` |
| `@amploupe` | `amp-loupe, amp-loupe-sq` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Tiny Square Around z₀` | `fit(@zamp, pad=80)` | `@zamp` | `amp-bridge` | `@hud, @wamp, @amploupe` | `grow(z-micro-sq, left); flow(amp-bridge, #B07D2B, 2)` |
| `2` | `2 · Mapped by Local f'(z₀)` | `fit(@wamp, amp-bridge, pad=74)` | `@wamp, amp-bridge` | `@zamp` | `@hud, @amploupe` | `flow(amp-bridge, #B07D2B, 2); grow(w-micro-sq, left)` |
| `3` | `3 · Magnify the Amplitwist` | `fit(@amploupe, pad=72)` | `@amploupe` | `@zamp, @wamp` | `@hud, amp-bridge` | `trace(amp-loupe-sq, #B07D2B); pulse(amp-loupe-sq)` |
| `4` | `4 · Explore Amplitwist Live` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Zoom Into a Microscopic Square` | `$z_0 + \Delta z$` | `MICRO-NEIGHBORHOOD :: \Delta w \approx f'(z_0)\,\Delta z` | `In Level 22, Cauchy–Riemann guaranteed that $f'(z_0)$ is a single complex number shared by all $360^\circ$ directions. // Drop a microscopic square around $z_0$ in the $z$-plane: because the square is tiny, the nonlinear curve of $w = z^2$ flattens into pure linear multiplication by $f'(z_0)$.` | `Cross the brass bridge to watch the tiny square land in the $w$-plane.` |
| `2` | `Complex Derivative = Scale + Twist` | `$f'(z_0) = r e^{i\phi}$` | `AMPLITWIST :: f'(z_0) = \lvert f'(z_0) \rvert \, e^{i \arg f'(z_0)}` | `Remember Level 06's Scale & Spin rule: multiplying every tiny offset $\Delta z$ by one complex number $f'(z_0)$ **scales every side uniformly by** $\lvert f'(z_0)\rvert$ **and rotates the entire square rigidly by** $\arg f'(z_0)$. // Tristan Needham coined the vivid name **Amplitwist** for this two-in-one geometric action.` | `Inspect the Amplitwist inside the optical magnifier loupe.` |
| `3` | `Squares Stay Squares Under the Microscope` | `$\lvert 2z_0 \rvert \times$ \| $\arg(2z_0)$` | `LOCAL SIMILARITY :: \text{scale} = \lvert 2z_0 \rvert, \quad \text{twist} = \arg(2z_0)` | `Inside the magnifier, compare the centered dashed blue input square against the brass output square: track the **Prussian Blue** $\Delta x$ edge and **Forest Pine** $i\Delta y$ edge rotating together through the brass twist arc $\arg(2z_0)$. // Unlike the faint dashed vermilion shear ghost, Cauchy–Riemann locks the image to a pure square—stretched equally in all directions with zero shear.` | `Move $z_0$, shrink $\varepsilon$, and test shear $p$ live.` |
| `4` | `Interactive Amplitwist Microscope` | `$\varepsilon \in [0.04, 0.32]$ \| $p \in [1.0, 1.6]$` | `ZETA BRIDGE :: \Delta w = f'(z_0)\,\Delta z + O(\lvert \Delta z \rvert^2)` | `**Try this:** Slide **Box** $\varepsilon$ down toward $0.04$ and watch the dotted exact $z^2$ curve snap straight onto the linear brass square as the $O(\varepsilon^2)$ error vanishes. // Then nudge **Shear** $p$ above $1.00$ to break Cauchy–Riemann and watch the pure square immediately skew into a vermilion parallelogram.` | `Let's verify that angle lock with a live precision protractor on $w = z^2$ in **Level 24**.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$\lvert f'(z_0) \rvert$` | `Uniform magnification factor ("ampli-") applied equally in all directions.` |
| `2` | `$\arg f'(z_0)$` | `Rigid rotation angle ("-twist") shared by every tangent ray at $z_0$.` |
