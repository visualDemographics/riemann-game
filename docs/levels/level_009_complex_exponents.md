# Level 09 — Complex Exponents ($2^s = e^{s\ln 2}$)

Edit this file and save—Vite hot-reloads Level 09 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 09 // COMPLEX EXPONENTS (2^s)"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 1 · ENGINE E1 · BASE 2"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Scrub σ and t to drive 2^s = e^{s ln 2}"` |
| `exp-plane` | `frame` | `520, 170, 880, 740` | Complex w-plane axes and unit reference circle |
| `clock-2` | `vector` | `960, 320, 240, 220` | Prussian Blue phasor `2^s` spinning at angular speed `ln 2 ≈ 0.693` |
| `clock-e` | `vector` | `960, 340, 200, 200` | Burnished Brass reference phasor `e^{it}` spinning at unit speed `1` |
| `freq-badge` | `panel` | `1420, 220, 380, 160` | Frequency comparison card showing `ω = ln 2 ≈ 0.6931` |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@clocks` | `clock-2, clock-e` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Rewrite 2 = e^{ln 2}` | `fit(exp-plane, clock-2, pad=80)` | `exp-plane, clock-2` | `-` | `@hud, clock-e, freq-badge` | `sweep(clock-2, 0.25, 1.0); spin(clock-2, 0, 1, 198.6)` |
| `2` | `2 · Compare Speeds: ln 2 vs 1` | `fit(exp-plane, @clocks, freq-badge, pad=80)` | `exp-plane, @clocks, freq-badge` | `-` | `@hud` | `spin(clock-2, 0, 0.85, 198.6); spin(clock-e, 0, 0.85, 286.5)` |
| `3` | `3 · Base Sets the Pitch` | `fit(exp-plane, @clocks, freq-badge, pad=76)` | `exp-plane, @clocks, freq-badge` | `-` | `@hud` | `spin(clock-2, 0, 0.7, 249.5); spin(clock-e, 0, 0.7, 360); pulse(freq-badge)` |
| `4` | `4 · Explore 2^s` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `How Do You Raise $2$ to a Complex Power?` | `$2^s = e^{s\ln 2}$` | `CHANGE OF BASE :: 2^s = e^{s\ln 2} = 2^\sigma e^{it\ln 2}` | `You already know what $e^s$ does—so to decode $2^s$, simply rewrite $2$ in disguise as $e^{\ln 2}$ using the natural logarithm. // The instant you substitute that identity, $2^{\sigma+it}$ inherits Level 08's exact split: a real stretch $2^\sigma$ multiplied by a unit rotation $e^{it\ln 2}$.` | `Now race $2^{it}$ side by side against the unit clock $e^{it}$.` |
| `2` | `Base $2$ Runs on a Slower Clock: $\ln 2$` | `$\omega_2 = \ln 2 \approx 0.6931$` | `ANGULAR FREQUENCY :: \omega_2 = \ln 2 \approx 0.6931\text{ rad/unit } t` | `Watch the race between the brass reference hand $e^{it}$ and the blue hand $2^s$. // Because $\ln 2 \approx 0.6931 < 1$, base $2$ ticks at roughly $69\%$ of base $e$'s angular speed—trailing steadily behind on every single lap around the clock.` | `What happens if you swap $2$ for $3$, $4$, $5$, or any integer $n$?` |
| `3` | `Every Integer Sings at Its Own Frequency $\ln n$` | `$n^s = n^\sigma e^{it\ln n}$` | `INTEGER PITCH :: n^s = n^\sigma e^{it\ln n}` | `Each integer $n$ brings its own natural gear ratio $\ln n$: $3^s$ spins at $\ln 3 \approx 1.099$, while $4^s = (2^2)^s$ spins at $2\ln 2$—exactly twice as fast as $2^s$. // Just like piano strings tuned to different pitches, every integer $n$ carries its own logarithmic frequency.` | `Race $2^s$ against $e^{it}$ live with the $\sigma$ and $t$ sliders.` |
| `4` | `Interactive Complex Power Lab` | `$\sigma \in [-0.8, 0.8]$ \| $t \in [0, 16]$` | `LOGARITHMIC CLOCK :: n^{\sigma + it} = n^\sigma \bigl(\cos(t\ln n) + i\sin(t\ln n)\bigr)` | `**Try this:** Sweep $t$ steadily from $0$ to $16$ and watch the brass $e^{it}$ hand lap the slower blue $2^s$ hand again and again, then drag $\sigma$ to scale $2^\sigma$ independently. // **Why it matters:** turning integers into logarithmic frequencies $\ln n$ is the exact mechanism that lets $\zeta(s)$ encode prime numbers as interference waves.` | `We are one minus sign away from the building block of the Riemann Hypothesis. Flip $+s$ to $-s$ in **Level 10**, and meet the **Zeta Atom** $n^{-s}$—the fundamental particle of $\zeta(s)$.` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `1` | `$2^\sigma$` | `Real magnitude controlled by $\sigma = \operatorname{Re}(s)$: grows for $\sigma > 0$, shrinks for $\sigma < 0$.` |
| `1` | `$e^{it\ln 2}$` | `Logarithmic rotation: spins at angular frequency $\ln 2 \approx 0.6931$ radians per unit $t$.` |
