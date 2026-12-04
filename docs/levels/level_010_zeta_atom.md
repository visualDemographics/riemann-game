# Level 10 — The Zeta Atom ($n^{-s}$)

Edit this file and save—Vite hot-reloads Level 10 in the browser immediately.
Tip: Press **`I`** in the browser to toggle the on-stage **Object ID Inspector** (hover any element to see its ID, click to copy).

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 10 // THE ZETA ATOM (n^-s)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · SYNCED PLANES"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub σ, t, and n to drive n^{-s}"` |
| `s-plane-frame` | `panel` | `110, 170, 760, 740` | Left complex s-plane (`σ = Re(s)`, `t = Im(s)`) with critical strip guide |
| `s-probe-dot` | `node` | `420, 320, 140, 140` | Cyan input point `s = σ + it` inside the s-plane |
| `bridge-arrow` | `flow` | `870, 480 -> 1050, 480` | Brass transform bridge `n^{-s} = n^{-σ} e^{-it ln n}` |
| `w-plane-frame` | `panel` | `1050, 170, 760, 740` | Right complex w-plane with unit circle `|w| = 1` |
| `atom-orbit-ring` | `frame` | `1230, 340, 400, 400` | Sage decay circle of radius `r = n^{-σ}` inside the w-plane |
| `atom-phasor` | `vector` | `1250, 360, 360, 360` | Cyan rotating phasor arrow `n^{-s}` from origin to `n^{-σ} e^{-it ln n}` |
| `atom-trail` | `flow` | `1210, 320, 440, 440` | Golden spiral locus traced as `t` or `σ` varies |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@s-plane` | `s-plane-frame, s-probe-dot` |
| `@w-plane` | `w-plane-frame, atom-orbit-ring, atom-phasor, atom-trail` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Pick s = σ + it` | `fit(s-plane-frame, s-probe-dot, pad=80)` | `@s-plane` | `bridge-arrow` | `@hud, @w-plane` | `sweep(s-probe-dot, 0.25, 1.0); pulse(s-probe-dot); flow(bridge-arrow, #B07D2B, 2)` |
| `2` | `2 · Radial Shrink n^{-σ}` | `fit(w-plane-frame, atom-orbit-ring, pad=80)` | `w-plane-frame, atom-orbit-ring, atom-phasor` | `@s-plane, bridge-arrow` | `@hud, atom-trail` | `flow(bridge-arrow, #B07D2B, 2); sweep(atom-orbit-ring, 1.73, 1.0); sweep(atom-phasor, 1.73, 1.0)` |
| `3` | `3 · Backward Spin -t ln n` | `fit(w-plane-frame, atom-phasor, atom-trail, pad=76)` | `@w-plane, bridge-arrow` | `@s-plane` | `@hud` | `trace(atom-trail, #B07D2B, atom-phasor); flow(bridge-arrow, #B07D2B, 2)` |
| `4` | `4 · Synced Two-Plane Lab` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `One Input Point $s$ Controls Every Atom` | `$s = \sigma + it$ \| $\sigma > 0$` | `THE INPUT PLANE :: s = \sigma + it \in \mathbb{C}` | `Welcome to the two-plane observatory. On the left sits a single complex number $s = \sigma + it$ that acts as a conductor's baton for every single term in $\zeta(s)$. // Moving right ($\sigma$) shrinks the atoms toward zero; moving up ($t$) spins them faster around the origin.` | `Cross the brass bridge to see how $\sigma$ pulls the arrow inward.` |
| `2` | `The Minus Sign Pulls $n^{-s}$ Inside the Unit Circle` | `$\lvert n^{-s} \rvert = n^{-\sigma}$ \| $n \ge 1$` | `RADIAL DECAY :: \lvert n^{-s} \rvert = n^{-\sigma} = \frac{1}{n^\sigma}` | `Watch both the green circle and the blue arrow shrink inward from the dashed unit circle to radius $n^{-\sigma}$. // Because the exponent is $-s$ instead of $+s$, larger $\sigma$ and larger integers $n$ crush the arrow tighter toward zero—the exact damping we need before adding infinitely many terms.` | `Now watch what the imaginary height $t$ does to that shrunken arrow.` |
| `3` | `Clockwise Spin at Logarithmic Speed $-t\ln n$` | `$\theta_n = -t\ln n$ \| $\omega = \ln n$` | `THE ZETA ATOM :: n^{-s} = n^{-\sigma} e^{-it\ln n}` | `Watch the arrow wind clockwise along its golden trail. Because of the minus sign in $n^{-it} = e^{-it\ln n}$, every integer $n$ turns backward at its own logarithmic pitch $\ln n$. // Later in our journey, those exact logarithmic frequencies are what turn prime numbers into musical waves.` | `Drive all three controls—$\sigma$, $t$, and $n$—across both planes.` |
| `4` | `Live Zeta Atom Explorer` | `$n^{-s} = n^{-\sigma}e^{-it\ln n}$` | `TWO-PLANE ACTION :: s = \sigma + it \;\longmapsto\; n^{-\sigma}\bigl(\cos(t\ln n) - i\sin(t\ln n)\bigr)` | `**Try this:** Hold $\sigma$ and $t$ fixed while stepping $n$ from $2$ up to $12$, watching each larger integer simultaneously shrink and swing further clockwise. // **Notice:** you have just forged the single atom $n^{-s}$—every complex property of $\zeta(s)$ emerges from bolting these shrinking, spinning atoms together head-to-tail.` | `You have completed **Chapter 1** and forged a single Zeta Atom $n^{-s}$. To build $\zeta(s) = \sum_{n=1}^\infty n^{-s}$, we have to add *infinitely many* of them without blowing up. In **Chapter 2 (Level 11)**, we start with Zeno's paradox of infinite tiles.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `3` | `$n^{-\sigma}$` | `Positive real radius controlled by $\sigma = \operatorname{Re}(s)$; shrinks faster for larger $\sigma$ and larger $n$.` |
| `3` | `$e^{-it\ln n}$` | `Unit-length clockwise rotation at angular speed $\ln n$ driven by $t = \operatorname{Im}(s)$.` |
