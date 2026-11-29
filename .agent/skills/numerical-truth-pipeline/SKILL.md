---
name: numerical-truth-pipeline
description: Run scripts/generate_math_data.py with mpmath (mp.dps = 30), emit deterministic JSON fixtures to src/data/generated/, and verify TypeScript numerical engines against mpmath parity thresholds.
---

# Numerical Truth Pipeline

## Invariants
- **Zero Fake Math**: Never substitute cartoon approximations or hardcoded paths where exact mathematics is computable.
- **High-Precision Ground Truth**: All static reference tables must be generated deterministically by `scripts/generate_math_data.py` using Python `mpmath` (`mp.dps = 30`) and committed to `src/data/generated/`.

## Float64 & Exact-Arithmetic Engineering Rules
- **Log-Space Functional Equation:** Implement `lnGamma(s)` (complex Lanczos in log-space) as the primary primitive in `src/math/gamma.ts`. Evaluate $\chi(s) = 2^s \pi^{s-1} \sin(\frac{\pi s}{2}) \Gamma(1-s)$ in log-space so the $\mp\frac{\pi}{2}t$ growth/decay cancels analytically before `exp()`, preventing `Float64` underflow/overflow at high $|t|$ ($\gamma_{200} \approx 396.38$).
- **Adaptive Normalized Borwein $\eta(s)$:** Scale term count $n \approx \lceil 0.9|t| + 14 \rceil$ and precompute normalized monotonic weights $w_k = (d_n - d_k)/d_n \in [0, 1]$ in log-space so `d_n` never overflows `Float64` and alternating sums suffer no catastrophic cancellation.
- **Native `BigInt` Exactness:** Represent exact rationals in `src/math/padic.ts` as `{ num: bigint; den: bigint }` and use exact integer modular arithmetic in `src/math/finiteFields.ts`.

## Workflow
1. Run `npm run gen:math` (`.venv/bin/python scripts/generate_math_data.py`).
2. Verify generated JSON artifacts in `src/data/generated/`:
   - `zeta_zeros.json`: first 200 non-trivial zeros $\gamma_k$.
   - `primes.json`: primes and von Mangoldt weights $\Lambda(n)$ up to $10{,}000$.
   - `verification_fixtures.json`: 100 cross-plane verification fixtures.
   - Each JSON file must include metadata (`mp_dps: 30`, generator script version, count).
3. Run `vitest run tests/math/` to verify TypeScript evaluators in `src/math/` (`complex.ts`, `gamma.ts`, `zeta.ts`, `explicitFormula.ts`, `spectral.ts`, `finiteFields.ts`, `hyperbolic.ts`, `padic.ts`):
   - $\zeta(s)$ via Borwein-accelerated $\eta(s)$ + functional equation: relative error $< 10^{-8}$ on the critical strip, plus partial Dirichlet and $\eta$ polygonal chain helpers.
   - $\Gamma(s)$ via complex Lanczos + reflection formula: relative error $< 10^{-11}$.
   - Explicit formula helpers: both aggregated $\psi_N(x)$ and single-zero conjugate-pair harmonic waves $-\frac{2x^{\sigma_0}}{|\rho|}\cos(\gamma\ln x - \arg\rho)$.
   - Elliptic curve point counts $\#E(\mathbb{F}_{q^n})$: exact integer equality, Hasse bound $|a_q| \le 2\sqrt{q}$, Weil root norm $|\alpha_i| = \sqrt{q}$.
   - Hyperbolic & $p$-adic invariants: Cayley $\mathbb{H} \leftrightarrow \mathbb{D}$ isometry/distance checks and exact rational adelic product formula $\prod_{p \le \infty} |x|_p = 1$.
   - Chebyshev $\psi(x)$ evaluation over 400 samples $\times$ 100 zeros completes in $< 4\text{ ms}$.
