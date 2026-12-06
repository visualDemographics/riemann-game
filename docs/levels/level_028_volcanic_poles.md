# Level 28 — Volcanic Poles & Lighthouse Winding

Edit this file and save—Vite hot-reloads Level 28 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 28 // VOLCANIC POLES & LIGHTHOUSE WINDING"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 3 · ENGINE E3 · ARGUMENT PRINCIPLE"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Walk θ around 1/(z-1) and scrub radius r"` |
| `pole-z-panel` | `panel` | `60, 170, 520, 740` | Left `z`-plane centered on the simple pole `z = 1` |
| `pole-loop` | `zone` | `150, 370, 340, 340` | Dashed Prussian Blue walking loop around `z = 1` |
| `pole-walker` | `node` | `290, 370, 60, 60` | Moving walker dot `z = 1 + r e^{iθ}` |
| `pole-volcano` | `panel` | `610, 170, 600, 740` | Center interactive 3D volcanic pole surface `|1/(z-1)| = 1/r` with lifted walk ring |
| `pole-w-panel` | `panel` | `1240, 170, 620, 740` | Right `w`-plane hosting the `w = 1/(z-1)` lighthouse beacon |
| `pole-beacon` | `vector` | `1400, 390, 300, 300` | Rotating Burnished Brass lighthouse beam `w = (1/r) e^{-iθ}` |
| `pole-orbit` | `flow` | `1400, 390, 300, 300` | Vermilion traced clockwise orbit of the beacon tip |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@pz` | `pole-z-panel, pole-loop, pole-walker` |
| `@pvolc` | `pole-volcano` |
| `@pw` | `pole-w-panel, pole-beacon, pole-orbit` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Walk Around Pole z = 1` | `fit(@pz, @pvolc, pad=72)` | `@pz, @pvolc` | `-` | `@hud, @pw` | `trace(pole-loop, #1D4E89); pulse(pole-walker)` |
| `2` | `2 · Beacon Spins Backwards (-θ)` | `fit(@pvolc, @pw, pad=72)` | `@pvolc, @pw` | `@pz` | `@hud` | `spin(pole-beacon, -240, 1.0, 0); trace(pole-orbit, #C0392B)` |
| `3` | `3 · One Loop = -360° Winding` | `fit(@pz, @pvolc, @pw, pad=66)` | `@pz, @pvolc, @pw` | `-` | `@hud` | `trace(pole-orbit, #C0392B); pulse(pole-walker)` |
| `4` | `4 · Explore Pole Winding` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Circle the Volcanic Pole at $z = 1$` | `$z = 1 + r e^{i\theta}$` | `SIMPLE POLE :: w(z) = \frac{1}{z - 1}, \quad \lvert w \rvert = \frac{1}{r}` | `At $z = 1$—the exact simple pole of $\zeta(s)$ we spotted in Level 20—the function $\frac{1}{z-1}$ erupts vertically to infinity like a volcanic chimney. // Instead of stepping into the crater, walk counterclockwise around it on a safe circle $z = 1 + r e^{i\theta}$ and watch the output.` | `Watch what the output vector $w = \frac{1}{z-1}$ does in the $w$-plane.` |
| `2` | `Walking $+ \theta$ Spins the Beacon $- \theta$` | `$w = \frac{1}{r} e^{-i\theta}$` | `NEGATIVE WINDING :: \frac{1}{r e^{i\theta}} = \frac{1}{r}\,e^{-i\theta}` | `Because dividing by $e^{i\theta}$ flips the angle sign from $+\theta$ to $-\theta$, **walking counterclockwise around a pole forces the output lighthouse beam to spin clockwise**! // And the closer you hug the crater ($r \to 0$), the longer the beam ($1/r$) shoots outward across the $w$-plane.` | `Complete the loop to count the total lighthouse turns.` |
| `3` | `The Argument Principle Counts Zeros Minus Poles` | `$N_{\text{turns}} = Z - P$` | `ARGUMENT PRINCIPLE :: \frac{1}{2\pi}\Delta_{\gamma}\arg f(z) = Z - P` | `A zero trapped inside your walking loop spins the output beacon $+1$ full turn ($+360^\circ$); a simple pole spins it $-1$ full turn ($-360^\circ$). // Later in **World 8**, this exact lighthouse counter will let us count every single zero of $\zeta(s)$ inside the Critical Strip without ever solving for them directly!` | `Walk the loop yourself and shrink $r$ toward the crater.` |
| `4` | `Interactive Lighthouse Pole Lab` | `$\theta \in [0^\circ, 360^\circ]$ \| $r \in [0.25, 1.1]$` | `WINDING LAW :: \Delta\arg\!\left(\frac{1}{z-1}\right) = -\Delta\theta` | `**Try this:** Sweep **walk** $\theta$ all the way to $360^\circ$ to complete one full $-360^\circ$ clockwise beacon loop, then shrink **radius** $r$ toward $0.25$ to watch the beam surge outward like a volcanic eruption. // **Notice:** no matter how wide or tight your loop is, the winding count stays locked at exactly $-1$ turn.` | `We now have all the pieces of conformal geometry—angles, harmonic averages, and poles. In **Level 29**, they snap together into the **Crystal Lock** that solves Level 00's riddle.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$Z$` | `Number of zeros inside the loop $\gamma$ (each adds $+1$ counterclockwise turn).` |
| `3` | `$P$` | `Number of poles inside the loop $\gamma$ (each subtracts $-1$ clockwise turn).` |
