# Level 05 — Head-to-Tail ($z_1 + z_2$)

Edit this file and save—Vite hot-reloads Level 05 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 05 // HEAD-TO-TAIL ADDITION"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · ROBOTIC ARM"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Rotate the second arm z_2 to steer z_1 + z_2"` |
| `plane-grid` | `axis` | `320, 170, 1280, 740` | Complex plane coordinate axes |
| `arm-z1` | `vector` | `960, 380, 240, 160` | Prussian Blue first arm segment `z_1` anchored at `0` |
| `arm-z2` | `vector` | `1180, 250, 220, 160` | Forest Pine second arm segment `z_2` hinged onto the tip of `z_1` |
| `sum-vector` | `flow` | `960, 250, 440, 290` | Burnished Brass resultant vector `z_1 + z_2` from `0` to the final tip |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@arms` | `arm-z1, arm-z2` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · First Arm z₁` | `fit(plane-grid, arm-z1, pad=80)` | `plane-grid, arm-z1` | `-` | `@hud, arm-z2, sum-vector` | `sweep(arm-z1, 0.25, 1.0)` |
| `2` | `2 · Hinge z₂ at Tip` | `fit(arm-z1, arm-z2, pad=85)` | `@arms` | `plane-grid` | `@hud, sum-vector` | `spin(arm-z2, 0, 1, 60)` |
| `3` | `3 · Net Displacement z₁+z₂` | `fit(plane-grid, @arms, sum-vector, pad=76)` | `plane-grid, @arms, sum-vector` | `-` | `@hud` | `trace(sum-vector, #B07D2B)` |
| `4` | `4 · Explore Articulated Arm` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `The First Link of a Robotic Arm` | `$z_1 = x_1 + i y_1$` | `FIRST DISPLACEMENT :: z_1 = x_1 + i y_1` | `Adding two complex numbers isn't abstract bookkeeping—it is literally chaining two joints of a robotic arm. Start by extending the first link $z_1$ out from the origin.` | `Now bolt the second link $z_2$ right onto the tip of $z_1$.` |
| `2` | `Hinge the Second Link Head-to-Tail` | `$z_2 = x_2 + i y_2$` | `SECOND DISPLACEMENT :: z_2 = x_2 + i y_2` | `Instead of starting $z_2$ back at zero, hinge its tail directly onto the head of $z_1$. // East-West steps add to East-West steps, and North-South steps add to North-South steps—completely independently.` | `Now measure the total reach from the base to the tip of the arm.` |
| `3` | `The Sum Is Your Net Reach` | `$z_1 + z_2 = (x_1+x_2) + i(y_1+y_2)$` | `COMPLEX ADDITION :: z_1 + z_2 = (x_1+x_2) + i(y_1+y_2)` | `The dashed brass arrow from the origin straight to the final joint is $z_1 + z_2$. // Keep this image in your pocket: in Chapter 2, $\zeta(s)$ will chain *infinitely many* shrinking arms head-to-tail into a spiraling lighthouse.` | `Swing the second joint live and watch where the brass resultant travels.` |
| `4` | `Interactive Robotic Arm` | `$\theta_2 \in [0^\circ, 360^\circ]$` | `TRIANGLE INEQUALITY :: \lvert z_1 + z_2 \rvert \le \lvert z_1 \rvert + \lvert z_2 \rvert` | `**Try this:** Spin $\theta_2$ until $z_2$ points the exact same way as $z_1$ (maximum reach), then spin $180^\circ$ opposite so the two arms fight each other (minimum reach).` | `Addition is effortless in city-block $(x, y)$ form—it just chains arrows head-to-tail. **Multiplication**, however, is where radar $(r, \theta)$ form shines. Watch lengths multiply and angles add in **Level 06**.` |
