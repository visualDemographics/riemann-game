# Level 02 — Half a Flip ($i$)

Edit this file and save—Vite hot-reloads Level 02 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 02 // HALF A FLIP (i)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · IMAGINARY UNIT"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub angle θ through 90° and 180°"` |
| `axes-2d` | `axis` | `360, 180, 1200, 720` | Real horizontal axis and imaginary vertical axis crossing at `0` |
| `vec-one` | `vector` | `960, 500, 260, 80` | Prussian Blue unit vector `+1` pointing East |
| `arc-quarter` | `flow` | `960, 280, 260, 260` | Brass `90°` quarter-turn arc from `+1` to `+i` |
| `vec-i` | `vector` | `920, 280, 80, 260` | Forest Pine vertical unit vector `+i` pointing North |
| `arc-second` | `flow` | `700, 280, 260, 260` | Vermilion second `90°` arc from `+i` to `-1` |
| `arc-third` | `flow` | `700, 540, 260, 260` | Burnished Brass third `90°` arc from `-1` to `-i` |
| `arc-fourth` | `flow` | `960, 540, 260, 260` | Prussian Blue fourth `90°` arc from `-i` to `+1` |
| `vec-neg-one` | `vector` | `700, 500, 260, 80` | Vermilion reflected vector `-1` pointing West |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@quarter` | `vec-one, arc-quarter, vec-i` |
| `@second` | `arc-second, vec-neg-one` |
| `@cycle-arcs` | `arc-quarter, arc-second, arc-third, arc-fourth` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Half of 180°` | `fit(axes-2d, vec-one, arc-quarter, vec-i, pad=80)` | `axes-2d, vec-one, arc-quarter` | `-` | `@hud, vec-i, @second, arc-third, arc-fourth` | `spin(vec-one, -90, 1); trace(arc-quarter, #B07D2B); flow(arc-quarter, #B07D2B, 2)` |
| `2` | `2 · Multiply by i Again` | `fit(vec-i, arc-second, vec-neg-one, pad=85)` | `vec-i, arc-second` | `axes-2d, vec-one, arc-quarter` | `@hud, vec-neg-one, arc-third, arc-fourth` | `spin(vec-i, -90, 1); trace(arc-second, #C0392B); flow(arc-second, #C0392B, 2)` |
| `3` | `3 · Why i² = -1` | `fit(axes-2d, @cycle-arcs, pad=76)` | `axes-2d, vec-one, @cycle-arcs` | `-` | `@hud, vec-i, vec-neg-one` | `spin(vec-one, -360, 1.3, 0, 4); trace(arc-quarter, #B07D2B); trace(arc-second, #C0392B); trace(arc-third, #B07D2B); trace(arc-fourth, #1D4E89)` |
| `4` | `4 · Explore Rotations` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Stopping Halfway Escapes the 1D Line` | `$i \cdot 1 = i$ \| $\Delta\theta = 90^\circ$` | `QUARTER-TURN OPERATOR :: i \cdot 1 = e^{i\pi/2}` | `If multiplying by $-1$ swings an arrow $180^\circ$, what single action performs exactly half of that turn? // Rotate $+1$ counterclockwise by $90^\circ$ and the arrow lifts straight off the real line, pointing North to a brand-new unit direction we call $i$.` | `Now apply that exact same $90^\circ$ turn one more time.` |
| `2` | `Two Quarter-Turns Make One Half-Turn` | `$i \cdot i = i^2 = -1$ \| $90^\circ + 90^\circ = 180^\circ$` | `WHY i² = -1 :: i^2 = e^{i\pi/2}\cdot e^{i\pi/2} = e^{i\pi} = -1` | `Apply a second $90^\circ$ counterclockwise turn to $+i$ and the arrow lands dead-on $-1$, completing the $180^\circ$ reversal we saw in Level 01. // There is nothing mystical or "imaginary" about $i^2 = -1$: Gauss and Argand realized it is simply the everyday geometry that two quarter-turns equal one half-turn.` | `Watch what happens when you keep multiplying by $i$ around all four quadrants.` |
| `3` | `The Four-Beat Compass Orbit` | `$i^4 = 1$ \| $4\text{ turns} = 360^\circ$` | `FOUR-FOLD CYCLE :: +1 \xrightarrow{\times i} +i \xrightarrow{\times i} -1 \xrightarrow{\times i} -i \xrightarrow{\times i} +1` | `Watch the arrow pause at each multiplication by $i$: $+1 \to +i \to -1 \to -i \to +1$, tracing a clean four-beat symmetry around the unit circle. // Imaginary numbers aren't fake—they are simply the North-South compass axis perpendicular to the East-West real line, unlocking a full 2D plane.` | `Take the wheel and sweep the heading smoothly through all $360^\circ$.` |
| `4` | `Interactive Quarter-Turn Explorer` | `$\theta \in [0^\circ, 360^\circ]$` | `UNIT ROTATION :: z(\theta) = \cos\theta + i\sin\theta` | `**Try this:** Scrub $\theta$ to $90^\circ$, $180^\circ$, $270^\circ$, and $360^\circ$ to hit all four cardinal powers of $i$, then pause at $45^\circ$ in between. // **Notice:** once you leave the 1D line, every angle on the circle is a smooth, continuous blend of East ($\cos\theta$) and North ($i\sin\theta$)—no more abrupt jumps.` | `Now that we have broken free of the 1D line into a full 2D compass, how do we give every single point on the sheet a precise address? In **Level 03**, we build the $z = x + iy$ coordinate grid.` |
