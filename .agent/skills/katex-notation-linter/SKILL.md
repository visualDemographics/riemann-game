---
name: katex-notation-linter
description: Validates every LaTeX string in src/content/ with strict KaTeX compilation and enforces canonical Riemann Hypothesis symbol conventions.
---

# KaTeX Notation Linter

## Strict Compilation Rule
Every math string across `src/content/` must compile cleanly under:
```ts
katex.renderToString(tex, { throwOnError: true, strict: "error" });
```

## Canonical Symbol Table
- Complex variable: $s = \sigma + it$ (avoid $z = x + iy$ when referring to the $\zeta$-domain; use $z$ for generic conformal maps in Act I).
- Non-trivial zeros: $\rho = \sigma_0 + i\gamma$ (with $\gamma_k > 0$ denoting imaginary parts on the upper critical line).
- Chebyshev psi function: $\psi(x) = \sum_{n \le x} \Lambda(n)$.
- Von Mangoldt function: $\Lambda(n)$.
- Completed zeta function: $\xi(s) = \frac{1}{2} s(s-1) \pi^{-s/2} \Gamma(s/2) \zeta(s)$.

## Execution
Run `npm run lint:katex` (`tsx scripts/lint_katex.ts`) before every checkpoint sign-off from Checkpoint 2 onward. Any KaTeX parse/strict error or notation drift blocks sign-off.
