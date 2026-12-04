# Level 04 — Radar Form ($r, \theta$)

Edit this file and save—Vite hot-reloads Level 04 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 04 // RADAR FORM (r, θ)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · POLAR"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub radius r and heading θ"` |
| `radar-rings` | `frame` | `560, 170, 800, 740` | Concentric polar radar circles and crosshairs centered at `0` |
| `radius-beam` | `vector` | `960, 320, 280, 220` | Prussian Blue radar beam of length `r = |z|` pointing to `z` |
| `angle-wedge` | `flow` | `960, 440, 140, 110` | Brass angle arc measuring counterclockwise heading `θ` from East |
| `projections` | `frame` | `960, 320, 280, 220` | Dashed right triangle dropping `r cos θ` and `r sin θ` onto the axes |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@polar` | `radius-beam, angle-wedge` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Distance r from Zero` | `fit(radar-rings, radius-beam, pad=80)` | `radar-rings, radius-beam` | `-` | `@hud, angle-wedge, projections` | `sweep(radius-beam, 0.3, 1.0)` |
| `2` | `2 · Heading Angle θ` | `fit(radar-rings, @polar, pad=80)` | `radar-rings, @polar` | `-` | `@hud, projections` | `spin(radius-beam, 0, 1, 60); trace(angle-wedge, #B07D2B)` |
| `3` | `3 · Converting to x + iy` | `fit(radar-rings, @polar, projections, pad=76)` | `radar-rings, @polar, projections` | `-` | `@hud` | `pulse(projections)` |
| `4` | `4 · Explore Radar Form` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `How Far Is the Target From Zero?` | `$r = \lvert z \rvert = \sqrt{x^2 + y^2}$` | `RADAR DISTANCE :: r = \lvert z \rvert = \sqrt{x^2 + y^2}` | `An air-traffic controller never asks "how many blocks East and North?"—they ask two much cleaner questions. // First: **how far away is the blip from the tower?** That straight-line reach from zero is the modulus $r = \sqrt{x^2 + y^2}$, which pins the target onto a single range ring.` | `Distance alone narrows the blip to a ring; next, lock onto its compass heading.` |
| `2` | `Which Way Is the Beam Pointing?` | `$\theta = \arg(z)$` | `RADAR HEADING :: \theta = \arg(z) \in [0^\circ, 360^\circ)` | `Second: **what angle is the beam swept counterclockwise from East?** That compass heading is the argument $\theta = \arg(z)$. // Together, range $r$ and heading $\theta$ pinpoint the exact same complex number as $(x, y)$—while making rotations effortless to read at a glance.` | `Drop a plumb line from the tip to see how radar translates back to city blocks.` |
| `3` | `One Right Triangle Translates Both Languages` | `$x = r\cos\theta$ \| $y = r\sin\theta$` | `POLAR TO CARTESIAN :: x = r\cos\theta, \quad y = r\sin\theta` | `Drop a dashed vertical plumb line from the arrow tip straight to the real axis. // A right triangle snaps into view: its horizontal shadow is $x = r\cos\theta$ and its vertical height is $y = r\sin\theta$. Every complex number speaks both Cartesian and polar languages fluently.` | `Sweep the radar beam live and watch both coordinate readouts stay locked together.` |
| `4` | `Interactive Radar Explorer` | `$z = r(\cos\theta + i\sin\theta)$` | `POLAR FORM :: z = r(\cos\theta + i\sin\theta)` | `**Try this:** Hold $r$ fixed and spin $\theta$ around a full $360^\circ$ circle, then lock $\theta = 60^\circ$ and slide $r$ to stretch the beam straight along a ray. // **Why it matters:** whenever we multiply complex numbers or build spinning zeta atoms $n^{-s}$, polar form turns messy algebra into pure geometry.` | `We have two languages for a single arrow. Now let's put two arrows together: first by **adding** them head-to-tail in **Level 05**—the exact motion that builds infinite series.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$r = \lvert z \rvert$` | `Modulus (length): straight-line distance from the origin to $z$.` |
| `3` | `$\theta = \arg(z)$` | `Argument (heading): counterclockwise angle from the positive real axis.` |
