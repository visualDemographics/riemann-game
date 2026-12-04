# Level 07 — The Orbit ($e^{i\theta}$)

Edit this file and save—Vite hot-reloads Level 07 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 07 // THE ORBIT (e^{iθ})"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · EULER ORBIT"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub angle θ around the unit circle"` |
| `unit-circle` | `frame` | `640, 220, 640, 640` | Unit circle `|z| = 1` centered at `(960, 540)` |
| `orbit-comet` | `node` | `960, 240, 320, 320` | Prussian Blue rotating radius vector `e^{iθ}` and glowing comet tip |
| `orbit-arc` | `flow` | `680, 260, 560, 560` | Burnished Brass swept arc along the unit circle from `0` to `θ` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@orbit` | `orbit-comet, orbit-arc` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Locked on Radius 1` | `fit(unit-circle, orbit-comet, pad=80)` | `unit-circle, orbit-comet` | `-` | `@hud, orbit-arc` | `pulse(unit-circle)` |
| `2` | `2 · Pure Imaginary Exponent` | `fit(unit-circle, @orbit, pad=80)` | `unit-circle, @orbit` | `-` | `@hud` | `spin(orbit-comet, 0, 1, 60); trace(orbit-arc, #B07D2B)` |
| `3` | `3 · Euler’s Formula` | `fit(unit-circle, @orbit, pad=76)` | `unit-circle, @orbit` | `-` | `@hud` | `pulse(orbit-comet)` |
| `4` | `4 · Explore the Orbit` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `What Could Raising $e$ to $i\theta$ Possibly Mean?` | `$\lvert e^{i\theta} \rvert = 1$` | `UNIT MODULUS :: \lvert e^{i\theta} \rvert = 1` | `You can't multiply $e$ by itself "$i$ times." Instead, ask what $e^x$ *does* physically: its rate of change is always $100\%$ of its current position, pushing straight outward. // Multiply that velocity by $i$, and the push turns $90^\circ$ sideways—steering the comet permanently around a circle of radius $1$.` | `Watch how $\theta$ measures the exact distance traveled along the circle.` |
| `2` | `Exponentials Become Pure Rotation` | `$e^{i\theta} = \cos\theta + i\sin\theta$` | `EULER'S FORMULA :: e^{i\theta} = \cos\theta + i\sin\theta` | `Because the comet moves strictly sideways at unit speed on a circle of radius $1$, after time $\theta$ it has swept out an arc of $\theta$ radians without ever drifting inward or outward. // Its East-West and North-South shadows are $\cos\theta$ and $\sin\theta$: Euler's formula is simply circular motion in disguise.` | `Follow the comet halfway around the circle to $\theta = \pi$.` |
| `3` | `Halfway Around Lands Dead-On $-1$` | `$e^{i\pi} + 1 = 0$` | `EULER'S IDENTITY :: e^{i\pi} + 1 = 0` | `Walk $\pi \approx 3.14159$ radians along a unit circle and you arrive at the exact opposite pole: $-1$. // That is why $e^{i\pi} + 1 = 0$ is no mystical coincidence—it simply states that walking halfway around a circle of radius $1$ carries you from $+1$ to $-1$.` | `Pilot the comet around the entire orbit yourself.` |
| `4` | `Interactive Unit Orbit` | `$\theta \in [0, 2\pi]$` | `SIDEWAYS VELOCITY :: \frac{d}{d\theta}e^{i\theta} = i\,e^{i\theta}` | `**Try this:** Pilot $\theta$ to $90^\circ$ ($\frac{\pi}{2}$), $180^\circ$ ($\pi$), and $270^\circ$ ($\frac{3\pi}{2}$) and watch $\cos\theta + i\sin\theta$ hit $+i$, $-1$, and $-i$ on the nose. // **Why it matters:** every wave, oscillation, and prime-frequency harmonic in Riemann's explicit formula is built out of unit-circle orbits like $e^{i\theta}$.` | `A purely imaginary exponent $it$ traps the arrow on the unit circle forever. What happens when we add a real part $\sigma$ back into the exponent? In **Level 08**, circles bloom into **growing and shrinking spirals**.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$\cos\theta$` | `Real (East-West) shadow of a unit comet at angle $\theta$.` |
| `2` | `$i\sin\theta$` | `Imaginary (North-South) shadow of a unit comet at angle $\theta$.` |
