# Level 32 — From Pascal to the Normal Bell

Edit this file and save—Vite hot-reloads Level 32 in the browser immediately.

---

## 1. Addressable Object Inventory

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 28, 780, 62` | Top-left title `"LEVEL 32 // FROM PASCAL TO THE NORMAL BELL"` |
| `hud-badge` | `hud` | `1470, 28, 390, 56` | Top-right badge `"WORLD 4 · ENGINE E4 · CENTRAL LIMIT"` |
| `hud-footer` | `hud` | `60, 982, 1800, 64` | Bottom prompt `"Interactive Mode: Increase rows n to watch Pascal bars lock onto e^{-x²}"` |
| `bell-stage` | `panel` | `90, 170, 1140, 740` | Left standardized histogram comparing Galton bars against the Gaussian bell |
| `bell-bars` | `zone` | `160, 260, 1000, 540` | Prussian Blue standardized binomial bars scaled by `√(n/2)` |
| `bell-curve` | `flow` | `160, 260, 1000, 540` | Burnished Brass continuous Gaussian curve `e^{-x²} / √π` |
| `bell-error-panel` | `panel` | `1270, 170, 580, 740` | Right max-error readout showing convergence `O(1/n)` as `n` grows |

---

## 2. Group Aliases (`@alias`)

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-badge, hud-footer` |
| `@bell` | `bell-stage, bell-bars, bell-curve` |
| `@err` | `bell-error-panel` |

---

## 3. Step Cue Sheet

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Center and Scale by √n` | `fit(bell-stage, bell-bars, pad=74)` | `bell-stage, bell-bars` | `-` | `@hud, bell-curve, @err` | `grow(bell-bars, bottom)` |
| `2` | `2 · Overlay the Gaussian Bell` | `fit(@bell, pad=72)` | `@bell` | `-` | `@hud, @err` | `trace(bell-curve, #B07D2B)` |
| `3` | `3 · Discrete Bars Melt Into the Bell` | `fit(@bell, @err, pad=68)` | `@bell, @err` | `-` | `@hud` | `trace(bell-curve, #B07D2B); pulse(bell-error-panel)` |
| `4` | `4 · Explore Pascal to Normal` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration

| Step | Title | Chips | Formula | Narrative | Segue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `Rescale the Galton Board by $\sqrt{n}$` | `$x = \frac{k - n/2}{\sqrt{n/2}}$` | `STANDARDIZED BIN :: x_k = \frac{k - n/2}{\sqrt{n/2}}, \qquad \Delta x = \frac{1}{\sqrt{n/2}}` | `As you add more rows to the Galton board, the pile spreads sideways like $\sqrt{n}$ while individual probabilities shrink like $1/\sqrt{n}$. // If we keep the total area locked to $1$ by rescaling width by $\sqrt{n/2}$ and height by $\sqrt{n/2}$, the discrete bars freeze into a single universal silhouette.` | `Lay the smooth Burnished Brass Gaussian curve directly over the bars.` |
| `2` | `The Universal Bell Curve $e^{-x^2}$` | `$e^{-x^2}$` | `DE MOIVRE–LAPLACE :: \sqrt{\frac{n}{2}}\,\frac{1}{2^n}\binom{n}{k} \;\longrightarrow\; \frac{1}{\sqrt{\pi}}\,e^{-x^2}` | `Watch the Burnished Brass curve $\frac{1}{\sqrt{\pi}}e^{-x^2}$ drape over the blue staircase: even at $n = 20$ rows, the step tops kiss the smooth bell almost pixel for pixel! // Out of pure coin-flipping combinatorics, two transcendent constants—Euler's $e$ and circular $\pi$—emerge together in one universal law.` | `Measure the exact gap between the discrete bars and the continuous bell.` |
| `3` | `Where Did That Mysterious $\sqrt{\pi}$ Come From?` | `$\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}$` | `TOTAL AREA :: \int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}` | `Because every probability distribution must enclose total area equal to $1$, we are forced to divide $e^{-x^2}$ by its full integral $\int_{-\infty}^{\infty} e^{-x^2}\,dx$. // Shockingly, that exact area equals $\sqrt{\pi} \approx 1.77245$—even though the bell curve $e^{-x^2}$ has no circles in sight and no elementary antiderivative!` | `Increase rows $n$ yourself and watch the max error collapse toward zero.` |
| `4` | `Interactive Pascal-to-Bell Bridge` | `$n \in [4, 48]$` | `CONVERGENCE :: \max_k \left\lvert P_{\text{bar}}(x_k) - \frac{e^{-x_k^2}}{\sqrt{\pi}} \right\rvert = O\!\left(\frac{1}{n}\right)` | `**Try this:** Slide **rows** $n$ from $4$ all the way up to $48$ and watch the jagged blue staircase smooth into the brass bell while the max-error gauge on the right drops toward $0.00$. // **Notice:** this exact bell $e^{-x^2}$ is also the heat kernel that will power World 5's Jacobi theta mirror!` | `How can we prove $\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}$ without an elementary antiderivative? In **Level 33**, we spin the bell into **3D**!` |

---

## 5. Formula Anatomy

| Step | Factor | Role |
| :--- | :--- | :--- |
| `2` | `$e^{-x^2}$` | `Super-exponential decay: tails vanish far faster than any power of $x$.` |
| `2` | `$1 / \sqrt{\pi}$` | `Exact normalization constant ensuring the bell encloses total probability $1$.` |
