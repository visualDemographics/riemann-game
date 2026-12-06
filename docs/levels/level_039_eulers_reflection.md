# Level 39 — Euler's Reflection Formula

Edit this file and save—Vite hot-reloads Level 39 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 39 // EULER'S REFLECTION (Γ(s)Γ(1-s) = π/sin πs)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · SINE MIRROR"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub s across (-2.5, 2.5) and orbit the 3D reflection fence"` |
| `refl-poles-panel` | `panel` | `60, 170, 520, 740` | Left real comparison of `Γ(s)` (blue) and mirrored `Γ(1-s)` (brass) |
| `refl-3d-fence` | `panel` | `610, 170, 600, 740` | Center interactive 3D `|Γ(s)Γ(1-s)| = |π/sin(πs)|` doubly-infinite pole fence |
| `refl-sine-panel` | `panel` | `1240, 170, 620, 740` | Right product curve `Γ(s)Γ(1-s)` locking exactly onto `π / sin(πs)` |
| `refl-sine-curve` | `flow` | `1295, 250, 510, 560` | Forest Pine `π / sin(πs)` arches matching `Γ(s)Γ(1-s)` identically |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@rpoles` | `refl-poles-panel` |
| `@r3d` | `refl-3d-fence` |
| `@rsine` | `refl-sine-panel, refl-sine-curve` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Mirror Γ(s) Across s = ½` | `fit(@rpoles, pad=76)` | `@rpoles` | `-` | `@hud, @r3d, @rsine` | `pulse(refl-poles-panel)` |
| `2` | `2 · Two Pole Fences Cover Every Integer` | `fit(@rpoles, @r3d, pad=72)` | `@rpoles, @r3d` | `-` | `@hud, @rsine` | `pulse(refl-3d-fence)` |
| `3` | `3 · Product Locks Onto π / sin(πs)` | `fit(@r3d, @rsine, pad=70)` | `@r3d, @rsine` | `@rpoles` | `@hud` | `trace(refl-sine-curve, #2D6A4F)` |
| `4` | `4 · Explore Euler's Reflection` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Plug $a = s$ and $b = 1 - s$ Into the Beta Bridge` | `$\Gamma(s)\Gamma(1-s) = B(s, 1-s)$` | `MIRROR PRODUCT :: \Gamma(s)\,\Gamma(1-s) = \frac{\Gamma(s)\Gamma(1-s)}{\Gamma(1)} = \int_{0}^{1} x^{s-1}(1-x)^{-s}\,dx` | `Take Level 38's Beta identity and set $a = s$, $b = 1 - s$: because $a + b = 1$ and $\Gamma(1) = 1$, the denominator vanishes! // Geometrically, $\Gamma(s)$ has poles at $0, -1, -2, \dots$ while its mirror image $\Gamma(1-s)$ has poles at $+1, +2, +3, \dots$—together they cover **every single integer** $\mathbb{Z}$!` | `Look at that doubly-infinite fence of integer poles in 3D.` |
| `2` | `What Other Function Has Simple Poles at Every Integer?` | `$\frac{1}{\sin(\pi s)}$` | `SINE POLES :: \sin(\pi s) = 0 \iff s \in \mathbb{Z} = \{\dots, -2, -1, 0, 1, 2, \dots\}` | `Orbit the center 3D landscape: multiplying the left pole fence $\Gamma(s)$ by the right pole fence $\Gamma(1-s)$ creates an evenly spaced row of volcanic chimneys at **every integer** $n \in \mathbb{Z}$! // That is the exact pole signature of the trigonometric wave $\frac{\pi}{\sin(\pi s)}$—the very $\sin$ factor inside Riemann's functional equation!` | `Compare $\Gamma(s)\Gamma(1-s)$ directly against $\frac{\pi}{\sin(\pi s)}$ on the right.` |
| `3` | `Exact Identity Across the Entire Complex Plane` | `$\Gamma(s)\Gamma(1-s) = \frac{\pi}{\sin(\pi s)}$` | `EULER REFLECTION :: \Gamma(s)\,\Gamma(1 - s) = \frac{\pi}{\sin(\pi s)}` | `Evaluating $B(s, 1-s) = \int_0^\infty \frac{u^{s-1}}{1+u}\,du$ (and checking $s = \tfrac{1}{2} \implies \Gamma(\tfrac{1}{2})^2 = \pi = \pi/\sin(\tfrac{\pi}{2})$) locks the constant to exact $\pi$. // By World 3's Crystal Lock, matching on $(0, 1)$ forces $\Gamma(s)\Gamma(1-s) \equiv \frac{\pi}{\sin(\pi s)}$ everywhere in $\mathbb{C} \setminus \mathbb{Z}$!` | `Scrub $s$ across positive and negative intervals to verify the exact lock live.` |
| `4` | `Interactive Reflection & Sine Mirror Lab` | `$s \in [-2.4, 2.4]$` | `ZETA BRIDGE :: \frac{\pi}{\sin(\pi s)} \;\longleftrightarrow\; \sin\!\left(\frac{\pi s}{2}\right)\Gamma(1 - s)` | `**Try this:** Slide $s$ to $0.50$ (hitting the minimum height $\pi \approx 3.142$), then sweep across $s = 0.25$ and $s = -0.35$: the blue dots of $\Gamma(s)\Gamma(1-s)$ sit **dead-center** on the Forest Pine arches of $\frac{\pi}{\sin(\pi s)}$. // **Why it matters:** this is how $\sin(\pi s/2)$ enters Riemann's functional equation!` | `One final symmetry identity—**Legendre Duplication** in **Level 40**—splits $\Gamma(s)$ into $\Gamma(\tfrac{s}{2})$ and completes our World 4 engine!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$\Gamma(s)\,\Gamma(1-s)$` | `Symmetric product about $s = 1/2$ combining both left and right Gamma pole fences.` |
| `3` | `$\pi / \sin(\pi s)$` | `Trigonometric reciprocal sharing the exact same simple poles and residues at every integer.` |
