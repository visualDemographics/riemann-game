# Level 24 — The $90^\circ$ Protractor

Edit this file and save—Vite hot-reloads Level 24 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 24 // THE 90° PROTRACTOR"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · ANGLE PRESERVATION"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub r and θ on w = z²"` |
| `prot-z-panel` | `panel` | `110, 170, 660, 740` | Left `z`-plane hosting two orthogonal tangent arms at `z₀` |
| `prot-z-arms` | `vector` | `430, 390, 180, 180` | Blue horizontal arm and green vertical arm meeting at `90.0°` |
| `prot-w-panel` | `panel` | `1010, 170, 780, 740` | Right `w = z²` plane showing the mapped tangent arms |
| `prot-w-arms` | `vector` | `1240, 390, 240, 240` | Mapped tangent arms `f'(z₀)·1` and `f'(z₀)·i` |
| `prot-arc` | `flow` | `1330, 480, 120, 120` | Burnished Brass protractor arc measuring the mapped corner angle |
| `prot-readout` | `hud` | `1060, 790, 680, 84` | Live dot-product angle measurement banner |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@protz` | `prot-z-panel, prot-z-arms` |
| `@protw` | `prot-w-panel, prot-w-arms, prot-arc, prot-readout` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Input Right-Angle Corner` | `fit(@protz, pad=80)` | `@protz` | `-` | `@hud, @protw` | `sweep(prot-z-arms, 0.2, 1.0)` |
| `2` | `2 · Mapped Tangent Arms` | `fit(prot-w-panel, prot-w-arms, pad=78)` | `prot-w-panel, prot-w-arms` | `@protz` | `@hud, prot-arc, prot-readout` | `sweep(prot-w-arms, 0.2, 1.0)` |
| `3` | `3 · Measure 90.0° With Protractor` | `fit(@protw, pad=74)` | `@protw` | `@protz` | `@hud` | `trace(prot-arc, #B07D2B); pulse(prot-readout)` |
| `4` | `4 · Explore Conformal Angles` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Two Orthogonal Arms at $z_0$` | `$\Delta z_1 \perp \Delta z_2$` | `INPUT CORNER :: \Delta z_2 = i\,\Delta z_1 \implies \angle(\Delta z_1, \Delta z_2) = 90^\circ` | `Plant a crisp $90^\circ$ corner at $z_0 = r e^{i\theta}$ in the input plane: one blue tangent arm pointing East ($\Delta z_1 = 1$) and one green tangent arm pointing North ($\Delta z_2 = i$). // Think of them as two ants leaving $z_0$ along perpendicular roads that are about to be mapped through $w = z^2$.` | `Pass both tangent arms through $w = z^2$.` |
| `2` | `Both Arms Spin by the Same Twist` | `$f'(z_0) = 2z_0$` | `TANGENT MAP :: v_1 = f'(z_0)\cdot 1, \quad v_2 = f'(z_0)\cdot i` | `Because $w = z^2$ is analytic, both tangent directions share the **exact same** complex multiplier $f'(z_0) = 2z_0$. // That means both arms rotate counterclockwise by the exact same twist angle $\arg(2z_0)$ and stretch by the exact same magnification $\lvert 2z_0\rvert$—keeping their relative separation untouched.` | `Drop the brass protractor arc between $v_1$ and $v_2$ to measure the angle.` |
| `3` | `Locked at $90.0^\circ$ Everywhere $f'(z_0) \neq 0$` | `$\cos\phi = 0 \implies 90.0^\circ$` | `CONFORMAL PROOF :: \angle(v_1, v_2) = \arccos\!\left(\frac{v_1 \cdot v_2}{\lvert v_1 \rvert \lvert v_2 \rvert}\right) = 90.0^\circ` | `The brass protractor computes the exact dot product and reads $90.0^\circ$—not $89.9^\circ$, not $90.1^\circ$, but an exact identity everywhere $f'(z_0) \neq 0$. // That single theorem explains why Level 00's $\zeta(s)$ fabric kept every single corner crisp across the entire complex plane!` | `Scrub $r$ and $\theta$ across the plane to try to break the $90.0^\circ$ lock.` |
| `4` | `Interactive $90^\circ$ Protractor` | `$r \in [0.4, 1.6]$ \| $\theta \in [0^\circ, 180^\circ]$ \| $p \in [1.0, 1.6]$` | `RIGIDITY :: f'(z_0) \neq 0 \implies \text{angle}(v_1, v_2) \equiv 90.0^\circ` | `**Try this:** Sweep $\theta$ from $0^\circ$ to $180^\circ$ and watch the two dashed crossing parabolas and their tangent arms spin around the $w$-plane while the readout stays frozen at $90.0^\circ$. // Then nudge **Shear** $p$ above $1.00$ to break Cauchy–Riemann and watch the brass right-angle square vanish as the corner angle skews away from $90.0^\circ$.` | `Wait—what happens at the **one special point** where $f'(z_0) = 0$ so the Amplitwist vanishes? In **Level 25**, we walk straight into that origin and watch angles snap!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$v_1 = f'(z_0)\cdot 1$` | `Image of the Eastward tangent ray under the local Amplitwist $f'(z_0)$.` |
| `2` | `$v_2 = i\,v_1$` | `Image of the Northward ray: still $i$ times $v_1$, so strictly rotated by $+90^\circ$.` |
