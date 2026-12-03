# Level 29 — The Crystal Lock

Edit this file and save—Vite hot-reloads Level 29 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 29 // THE CRYSTAL LOCK (IDENTITY THEOREM)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · RIGID CONTINUATION"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Add seam tweak k > 0 to test uniqueness"` |
| `disk-base` | `panel` | `110, 170, 720, 740` | Left plane hosting base analytic disk `D₁` (Prussian Blue) |
| `disk-ext` | `zone` | `320, 360, 360, 360` | Second overlapping analytic disk `D₂` (Burnished Brass) |
| `overlap-lens` | `zone` | `310, 410, 140, 260` | Forest Pine overlap lens `D₁ ∩ D₂` |
| `seam-panel` | `panel` | `1010, 170, 780, 740` | Right overlap seam comparison plot |
| `seam-analytic` | `flow` | `1080, 320, 640, 440` | Prussian Blue true analytic continuation along `D₁ ∩ D₂` |
| `seam-tweak` | `flow` | `1080, 320, 640, 440` | Candidate second extension (Forest Pine when locked, Vermilion when torn) |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@disks` | `disk-base, disk-ext, overlap-lens` |
| `@seam` | `seam-panel, seam-analytic, seam-tweak` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Overlapping Analytic Disks` | `fit(@disks, pad=80)` | `@disks` | `-` | `@hud, @seam` | `sweep(disk-ext, 0.25, 1.0); pulse(overlap-lens)` |
| `2` | `2 · Overlap Lens Locks Every Taylor Term` | `fit(@seam, pad=76)` | `@seam` | `@disks` | `@hud` | `trace(seam-analytic, #1D4E89); trace(seam-tweak, #2D6A4F, 0.55)` |
| `3` | `3 · Two Extensions Must Be Identical` | `fit(@disks, @seam, pad=72)` | `@disks, @seam` | `-` | `@hud` | `trace(seam-tweak, #2D6A4F); pulse(overlap-lens)` |
| `4` | `4 · Explore Crystal Rigidity` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Overlap Two Analytic Disks $D_1$ and $D_2$` | `$D_1 \cap D_2 \neq \emptyset$` | `POWER SERIES LOCK :: f(z) = \sum_{n=0}^{\infty} \frac{f^{(n)}(z_0)}{n!}(z - z_0)^n` | `Suppose we know an analytic function inside the blue disk $D_1$ and want to extend it into a new brass disk $D_2$ that overlaps $D_1$ along a green lens. // Could two different analysts invent two different analytic extensions into $D_2$?` | `Zoom into the overlap lens $D_1 \cap D_2$ to see why the answer is a flat **no**.` |
| `2` | `Every Derivative at $z_0$ Is Frozen by the Overlap` | `$f_1 = f_2 \text{ on } D_1 \cap D_2$` | `IDENTITY THEOREM :: f_1\vert_{D_1 \cap D_2} = f_2\vert_{D_1 \cap D_2} \implies f_1 \equiv f_2` | `Inside the green overlap lens, any point $z_0$ has all of its derivatives $f'(z_0), f''(z_0), f'''(z_0), \dots$ completely determined by $D_1$! // Because an analytic function equals its Taylor series, those derivatives **dictate** every single value across $D_2$.` | `Try to bend the second extension anyway and watch what happens.` |
| `3` | `Analytic Functions Are Crystals, Not Clay` | `$\text{Unique continuation}$` | `CRYSTAL RIGIDITY :: \text{1 formula on } \Omega_0 \implies \text{at most 1 analytic extension}$` | `A smooth real curve is clay—you can bend one end without moving the other. // **An analytic function is a crystal**: know it on any tiny open patch, and the rest of the crystal is uniquely locked across the entire complex plane!` | `Try tweaking the seam yourself to see why conflicting extensions tear.` |
| `4` | `Interactive Crystal Seam Tester` | `$k \in [0, 0.6]$ \| $\sigma \in [0.3, 1.0]$` | `UNIQUENESS :: k > 0 \implies \text{non-analytic tear on } D_1 \cap D_2` | `**Try this:** Slide **seam tweak** $k$ from $0.00$ up to $0.25$: the moment you introduce even a tiny disagreement, the red curve rips away from the blue crystal along the overlap seam.` | `Now bring the Crystal Lock straight back to **Riemann's zeta function** in **Level 30**—and answer Level 00's riddle once and for all.` |
