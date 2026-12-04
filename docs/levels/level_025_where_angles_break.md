# Level 25 — Where Angles Break

Edit this file and save—Vite hot-reloads Level 25 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 25 // WHERE ANGLES BREAK (f′(0) = 0)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · BRANCH POINT"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Slide dist r → 0.00 to watch 90° double to 180°"` |
| `branch-z-panel` | `panel` | `110, 170, 660, 740` | Left `z`-plane hosting an opening wedge of angle `α` |
| `branch-wedge-z` | `flow` | `400, 390, 200, 200` | Input wedge rays separated by `α` |
| `branch-origin` | `node` | `400, 520, 60, 60` | Vermilion branch point marker at `z = 0` where `f'(0) = 0` |
| `branch-w-panel` | `panel` | `1010, 170, 780, 740` | Right `w = z²` plane showing the mapped wedge |
| `branch-wedge-w` | `flow` | `1240, 390, 280, 280` | Mapped rays separated by `2α` when `z₀ = 0` |
| `branch-angle-arc` | `flow` | `1320, 480, 140, 140` | Vermilion/Brass opening angle arc measuring `90°` vs `180°` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@bz` | `branch-z-panel, branch-wedge-z, branch-origin` |
| `@bw` | `branch-w-panel, branch-wedge-w, branch-angle-arc` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Corner at Branch z = 0` | `fit(@bz, pad=80)` | `@bz` | `-` | `@hud, @bw` | `trace(branch-wedge-z, #1D4E89); pulse(branch-origin)` |
| `2` | `2 · Mapped Wedge Snaps to 2α` | `fit(@bw, pad=76)` | `@bw` | `@bz` | `@hud` | `trace(branch-wedge-w, #2D6A4F); trace(branch-angle-arc, #C0392B, 0.45)` |
| `3` | `3 · Only f'(0) = 0 Breaks Conformality` | `fit(@bz, @bw, pad=72)` | `@bz, @bw` | `-` | `@hud` | `trace(branch-angle-arc, #C0392B); pulse(branch-origin)` |
| `4` | `4 · Explore the Branch Point` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Plant a $90^\circ$ Wedge Directly on $z = 0$` | `$z_0 = 0$ \| $f'(0) = 0$` | `CRITICAL POINT :: f(z) = z^2 \implies f'(0) = 2(0) = 0` | `In Level 24, our conformal proof had one tiny fine-print condition: $f'(z_0) \neq 0$. // Place a crisp $90^\circ$ wedge directly on the vermilion origin $z = 0$, where $f'(0) = 0$ kills the linear Amplitwist completely so the quadratic term $z^2$ takes over.` | `Watch what $w = z^2$ does to that $90^\circ$ corner.` |
| `2` | `At $z = 0$, $90^\circ$ Snaps Open to $180^\circ$` | `$90^\circ \to 180^\circ$` | `ANGLE DOUBLING :: (r e^{i\theta})^2 = r^2 e^{i(2\theta)} \implies \Delta\theta_w = 2\alpha` | `Because squaring doubles every polar angle measured from the origin, the East ray ($0^\circ$) stays pinned at $0^\circ$, while the North ray ($90^\circ$) swings all the way to $180^\circ$. // A crisp right angle has just been flattened into a straight line—conformality breaks right at the branch point!` | `Compare both planes side by side.` |
| `3` | `Conformality Fails Only at Isolated Branch Points` | `$\text{zeros of } f'$` | `EXCEPTIONAL SET :: \text{Conformal everywhere except } \{z : f'(z) = 0\}` | `Step even a tiny distance off $z = 0$, and the linear Amplitwist $f'(z_0) = 2z_0 \neq 0$ wakes right back up, snapping the angle back to $\alpha$. // Only at isolated critical points where $f'(z) = 0$ can a conformal fabric pinch or multiply its angles.` | `Slide **dist** $r$ off $0.00$ yourself to watch the snap happen live.` |
| `4` | `Interactive Branch Point Probe` | `$r \in [0, 1.2]$ \| $\alpha \in [30^\circ, 120^\circ]$` | `BRANCH LAW :: \theta_{\text{out}} = \begin{cases} 2\alpha & r = 0 \\ \alpha & r > 0 \end{cases}` | `**Try this:** Drag **dist** $r$ from $0.00$ up to $0.25$ to watch the mapped opening angle snap instantly from $180^\circ$ **(DOUBLED!)** back to $90^\circ$ **(PRESERVED)**, then vary **wedge** $\alpha$ at $r = 0$. // **Notice:** whenever a saddle point appears in $\zeta(s)$ (where $\zeta'(s) = 0$), its conformal grid doubles angles in this exact way.` | `Now that we understand how analytic maps behave locally, what about their global hills and valleys? In **Level 26**, we discover why harmonic landscapes can **never** have a mountain peak.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$r^2$` | `Radial compression near $0$: tiny steps shrink quadratically faster than linearly.` |
| `2` | `$e^{i(2\theta)}$` | `Exact angle doubling at the branch point $z = 0$ where $f'(0) = 0$.` |
