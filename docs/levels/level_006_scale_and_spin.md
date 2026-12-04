# Level 06 — Scale & Spin ($z_1 \cdot z_2$)

Edit this file and save—Vite hot-reloads Level 06 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 06 // SCALE & SPIN (z₁ · z₂)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · MULTIPLICATION"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub r₂ and θ₂ to multiply lengths and add angles"` |
| `polar-stage` | `frame` | `460, 170, 1000, 740` | Polar coordinate backdrop centered at `0` |
| `factor-z1` | `vector` | `960, 380, 200, 160` | Prussian Blue first factor `z_1` (`r_1`, `θ_1`) |
| `factor-z2` | `vector` | `960, 350, 180, 190` | Forest Pine second factor `z_2` (`r_2`, `θ_2`) |
| `product-vec` | `vector` | `660, 220, 300, 320` | Burnished Brass product `z_1 · z_2` with length `r_1 r_2` and angle `θ_1 + θ_2` |
| `angle-sum-arc` | `flow` | `840, 390, 240, 160` | Brass angle arc demonstrating `θ_1 + θ_2` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@factors` | `factor-z1, factor-z2` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Two Polar Factors` | `fit(polar-stage, @factors, pad=80)` | `polar-stage, @factors` | `-` | `@hud, product-vec, angle-sum-arc` | `pulse(factor-z1, factor-z2)` |
| `2` | `2 · Angles Add: θ₁ + θ₂` | `fit(factor-z1, angle-sum-arc, product-vec, pad=85)` | `@factors, angle-sum-arc, product-vec` | `polar-stage` | `@hud` | `spin(product-vec, 0, 1, 60); trace(angle-sum-arc, #B07D2B)` |
| `3` | `3 · Lengths Multiply: r₁ · r₂` | `fit(polar-stage, @factors, product-vec, pad=76)` | `polar-stage, @factors, product-vec, angle-sum-arc` | `-` | `@hud` | `sweep(product-vec, 0.45, 1.0)` |
| `4` | `4 · Explore Scale & Spin` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Two Arrows Waiting to Multiply` | `$z_1 = (r_1, \theta_1)$ \| $z_2 = (r_2, \theta_2)$` | `POLAR FACTORS :: z_1 = r_1 e^{i\theta_1}, \quad z_2 = r_2 e^{i\theta_2}` | `If you multiply $(x_1 + iy_1)(x_2 + iy_2)$ by brute-force FOIL algebra, you get a tangle of four cross-terms that hides what is actually happening in space. // Switch to radar form and the fog lifts immediately: each arrow is simply a stretch factor $r$ paired with a compass heading $\theta$.` | `Watch what multiplication does to the two headings first.` |
| `2` | `Multiplication Adds Angles` | `$\arg(z_1 z_2) = \theta_1 + \theta_2$` | `ANGLE ADDITION :: \arg(z_1 z_2) = \theta_1 + \theta_2` | `Multiplying $z_1$ by $z_2$ grabs the arrow $z_1$ and swings it counterclockwise by $z_2$'s compass angle $\theta_2$. // Notice how cleanly this unifies every special case you already know: multiplying by $-1$ adds $180^\circ$, multiplying by $+i$ adds $90^\circ$, and multiplying by $+1$ adds $0^\circ$.` | `Now watch what happens to the length at the exact same moment.` |
| `3` | `Lengths Multiply While Angles Add` | `$\lvert z_1 z_2 \rvert = r_1 \cdot r_2$` | `SCALE-AND-SPIN LAW :: z_1 z_2 = (r_1 r_2)\,e^{i(\theta_1 + \theta_2)}` | `At the exact instant the angles add, the lengths multiply to $r_1 \cdot r_2$. // That is the entire geometry of complex multiplication in three words: **Scale and Spin**—and because every direction rotates by the same angle, complex derivatives will later preserve every $90^\circ$ corner in conformal maps.` | `Take control of $r_2$ and $\theta_2$ to feel scale-and-spin live.` |
| `4` | `Interactive Scale & Spin Lab` | `$r_2 \in [0.4, 1.6]$ \| $\theta_2 \in [0^\circ, 180^\circ]$` | `COMPLEX PRODUCT :: z_1 z_2 = r_1 r_2 \bigl(\cos(\theta_1+\theta_2) + i\sin(\theta_1+\theta_2)\bigr)` | `**Try this:** Lock $r_2 = 1.00$ and sweep $\theta_2$ to see pure rigid rotation with zero stretching, then slide $r_2$ below $1$ to watch the brass product pull inward. // **Notice:** multiplying by a fixed complex number never shears or squashes shapes—it only scales and rotates the entire plane uniformly.` | `Notice a miracle hiding in that rule: **multiplying adds angles**—which is the exact same superpower that exponents have ($e^a \cdot e^b = e^{a+b}$)! In **Level 07**, that single clue turns $e^{i\theta}$ into pure circular motion.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$r_1 \cdot r_2$` | `Radial stretch: lengths multiply just like ordinary positive real numbers.` |
| `3` | `$\theta_1 + \theta_2$` | `Angular spin: compass headings add counterclockwise around the origin.` |
