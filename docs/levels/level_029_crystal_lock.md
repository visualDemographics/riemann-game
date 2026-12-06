# Level 29 — The Crystal Lock

Edit this file and save—Vite hot-reloads Level 29 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 29 // THE CRYSTAL LOCK (IDENTITY THEOREM)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · RIGID CONTINUATION"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Add seam tweak k > 0 to test uniqueness"` |
| `disk-base` | `panel` | `60, 170, 520, 740` | Left plane hosting base analytic disk `D₁` (Prussian Blue) |
| `disk-ext` | `zone` | `210, 390, 290, 290` | Second overlapping analytic disk `D₂` (Burnished Brass) |
| `overlap-lens` | `zone` | `245, 430, 120, 220` | Forest Pine overlap lens `D₁ ∩ D₂` |
| `crystal-surface` | `panel` | `610, 170, 600, 740` | Center interactive 3D analytic crystal sheet welding `D₁` and `D₂` across the overlap seam |
| `seam-panel` | `panel` | `1240, 170, 620, 740` | Right overlap seam comparison plot |
| `seam-analytic` | `flow` | `1295, 320, 510, 440` | Prussian Blue true analytic continuation along `D₁ ∩ D₂` |
| `seam-tweak` | `flow` | `1295, 320, 510, 440` | Candidate second extension (Forest Pine when locked, Vermilion when torn) |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@disks` | `disk-base, disk-ext, overlap-lens` |
| `@csurf` | `crystal-surface` |
| `@seam` | `seam-panel, seam-analytic, seam-tweak` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Overlapping Analytic Disks` | `fit(@disks, @csurf, pad=72)` | `@disks, @csurf` | `-` | `@hud, @seam` | `sweep(disk-ext, 0.25, 1.0); pulse(overlap-lens)` |
| `2` | `2 · Overlap Lens Locks Every Taylor Term` | `fit(@csurf, @seam, pad=72)` | `@csurf, @seam` | `@disks` | `@hud` | `trace(seam-analytic, #1D4E89); trace(seam-tweak, #2D6A4F, 0.55)` |
| `3` | `3 · Two Extensions Must Be Identical` | `fit(@disks, @csurf, @seam, pad=66)` | `@disks, @csurf, @seam` | `-` | `@hud` | `trace(seam-tweak, #2D6A4F); pulse(overlap-lens)` |
| `4` | `4 · Explore Crystal Rigidity` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Overlap Two Analytic Disks $D_1$ and $D_2$` | `$D_1 \cap D_2 \neq \emptyset$` | `POWER SERIES LOCK :: f(z) = \sum_{n=0}^{\infty} \frac{f^{(n)}(z_0)}{n!}(z - z_0)^n` | `Suppose we know an analytic function inside the blue disk $D_1$ and want to extend it outward into a new brass disk $D_2$ that overlaps $D_1$ along a green lens. // Could two clever mathematicians invent two *different* smooth analytic extensions into $D_2$ that still agree inside the lens?` | `Zoom into the overlap lens $D_1 \cap D_2$ to see why the answer is a flat **no**.` |
| `2` | `Every Derivative at $z_0$ Is Frozen by the Overlap` | `$f_1 = f_2 \text{ on } D_1 \cap D_2$` | `IDENTITY THEOREM :: f_1\vert_{D_1 \cap D_2} = f_2\vert_{D_1 \cap D_2} \implies f_1 \equiv f_2` | `Pick any point $z_0$ inside the green overlap lens: every single derivative $f'(z_0), f''(z_0), f'''(z_0), \dots$ is already completely frozen by $D_1$! // Because an analytic function equals its convergent Taylor series inside $D_2$, those frozen derivatives **dictate** every single value across the entire brass disk.` | `Try to bend the second extension anyway and watch what happens.` |
| `3` | `Analytic Functions Are Crystals, Not Clay` | `$\text{Unique continuation}$` | `CRYSTAL RIGIDITY :: \text{1 formula on } \Omega_0 \implies \text{at most 1 analytic extension}` | `A smooth real curve is clay—you can sculpt one end without disturbing the other. // **An analytic function is a crystal**: know its values on any tiny open patch (or even a short line segment), and the rest of the crystal is uniquely locked across the entire complex plane!` | `Try tweaking the seam yourself to see why conflicting extensions tear.` |
| `4` | `Interactive Crystal Seam Tester` | `$k \in [0, 0.6]$ \| $\sigma \in [0.3, 1.0]$` | `UNIQUENESS :: k > 0 \implies \text{non-analytic tear on } D_1 \cap D_2` | `**Try this:** Slide **seam tweak** $k$ from $0.00$ up to $0.25$ and shift $\sigma$ to move the overlap lens: the instant $k > 0$, the red curve rips away from the blue crystal along the seam. // **Why it matters:** this Identity Theorem guarantees there is at most *one* true analytic continuation of $\zeta(s)$.` | `Now bring the Crystal Lock straight back to **Riemann's zeta function** in **Level 30**—and answer Level 00's riddle once and for all.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `1` | `$f^{(n)}(z_0)$` | `The $n$-th complex derivative at $z_0$, fixed uniquely by the overlap lens $D_1 \cap D_2$.` |
| `1` | `$(z - z_0)^n$` | `Re-centered power-series basis that propagates $f$ strictly outward across $D_2$.` |
