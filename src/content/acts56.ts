import { type LessonSpec } from './schema.ts';

export const ACT_5_LESSON: LessonSpec = {
  id: 'act-5',
  code: 'Act V',
  title: 'The Unsolved Frontier',
  subtitle: 'Hermitian Level Repulsion & GUE Pair Correlation',
  track: 1,
  narrativeHook:
    'In 1972, Hugh Montgomery discovered that the spacing between zeta zeros matches the eigenvalue statistics of heavy atomic nuclei—and random **Hermitian matrices**. Why do prime-counting zeros behave like quantum energy levels?',
  explorationPrompt:
    '1) In **Hermitian Trap**, toggle **Enforce Hermitian ($H = H^\\dagger$)** off and on to see eigenvalues snap onto $\\mathbb{R}$, and watch the gap $\\Delta\\lambda$. 2) In **Clump Detector**, compare **Pair Correlation $R_2(u)$** and **Nearest-Neighbor Spacings $p(s)$** for all $200$ unfolded zeta zeros against GUE and Poisson curves.',
  theory: {
    heading: 'Spectral Repulsion & The Hilbert–Pólya Conjecture',
    paragraphs: [
      'A **Hermitian matrix** satisfies $H = H^\\dagger$ (conjugate transpose). The **3-line real-eigenvalue proof** shows why its eigenvalues are always real: if $Hv = \\lambda v$, then $\\lambda \\|v\\|^2 = v^\\dagger H v = (H^\\dagger v)^\\dagger v = \\overline{\\lambda} \\|v\\|^2$, forcing $\\lambda = \\overline{\\lambda} \\in \\mathbb{R}$.',
      'For a $2\\times 2$ Hermitian matrix $H = \\begin{pmatrix} a & b+ic \\\\ b-ic & d \\end{pmatrix}$, the eigenvalue gap is $\\Delta\\lambda = \\sqrt{(a-d)^2 + 4b^2 + 4c^2}$. Achieving $\\Delta\\lambda = 0$ requires **three** independent real parameters $(a-d, b, c)$ to vanish simultaneously—producing **codimension-3 level repulsion** ($P(\\text{gap} < u) \\propto u^2$), unlike **Poisson clumping** where independent numbers collide easily.',
      'After **local unfolding** $\\tilde{\\gamma}_k = \\frac{\\gamma_k}{2\\pi}\\ln\\frac{\\gamma_k}{2\\pi e}$ to unit mean density, the $200$ verified zeta zeros match **GUE pair correlation** $R_2(u) = 1 - (\\frac{\\sin\\pi u}{\\pi u})^2$.',
    ],
    equations: [
      '\\Delta\\lambda = \\sqrt{(a - d)^2 + 4b^2 + 4c^2}',
      'R_2(u) = 1 - \\left(\\frac{\\sin \\pi u}{\\pi u}\\right)^2',
    ],
  },
  checkpoint: {
    prompt:
      'Why do Hermitian matrix eigenvalues (and zeta zeros) exhibit **codimension-3 level repulsion** near zero spacing ($u \\to 0$), whereas independent random Poisson points clump together?',
    options: [
      {
        id: 'a',
        label: 'Because making $\\Delta\\lambda = 0$ in a $2\\times 2$ Hermitian matrix forces three real parameters ($a-d, b, c$) to hit $0$ simultaneously, whereas a 1D collision only tunes one parameter.',
        isCorrect: true,
        feedback:
          'Exact! Avoiding a single point in $\\mathbb{R}^3$ suppresses small gaps quadratically ($\\propto u^2$), matching the $1 - (\\frac{\\sin\\pi u}{\\pi u})^2$ dip at $u = 0$.',
      },
      {
        id: 'b',
        label: 'Because Hermitian matrices can only have integer eigenvalues.',
        isCorrect: false,
        feedback:
          'Hermitian eigenvalues can be any real numbers; repulsion comes from the 3-parameter off-diagonal coupling, not integrality.',
      },
      {
        id: 'c',
        label: 'Because Poisson points have $R_2(0) = 0$ while GUE has $R_2(0) = 1$.',
        isCorrect: false,
        feedback:
          'It is the reverse: Poisson has $R_2(u) = 1$ everywhere (no repulsion), while GUE has $R_2(0) = 0$ (strong repulsion).',
      },
    ],
  },
  unbox: {
    chamberCode: 'V-G',
    title: 'Hilbert–Pólya & Montgomery\'s Pair Correlation',
    summary:
      'Hilbert and Pólya conjectured that the ordinates $\\gamma_k$ are eigenvalues of a self-adjoint operator $T$ such that $\\frac{1}{2} + iT$ gives the zeros. Montgomery proved that for test functions supported in $(-1, 1)$, the pair correlation of zeta zeros agrees with Dyson\'s GUE.',
    tex: 'R_2(u) = 1 - \\left(\\frac{\\sin \\pi u}{\\pi u}\\right)^2, \\qquad p_{\\text{GUE}}(s) \\approx \\frac{32}{\\pi^2}s^2 e^{-4s^2/\\pi}',
  },
  frontierBridge:
    'In Act VII, we inspect actual self-adjoint operators whose spectra obey trace formulas—the hyperbolic Laplacian on $\\operatorname{SL}_2(\\mathbb{Z})\\backslash\\mathbb{H}$ and the Berry–Keating dilation operator $H = xp$.',
};

export const ACT_6_LESSON: LessonSpec = {
  id: 'act-6',
  code: 'Act VI',
  title: 'Pushing Back the Wall',
  subtitle: 'Trig Shield, N(T) Counter & Dirichlet L(s, χ₄) Prime Race',
  track: 2,
  narrativeHook:
    'Even without proving RH, nineteenth-century analysts pushed the zero-free region off $\\operatorname{Re}(s) = 1$ using a remarkably elementary three-line trigonometric inequality—enough to prove the Prime Number Theorem.',
  explorationPrompt:
    '1) In **Trig Shield**, adjust $\\sigma$ and $t$ to verify the 3-probe product $|\\zeta(\\sigma)^3\\zeta(\\sigma+it)^4\\zeta(\\sigma+2it)| \\ge 1$. 2) In **N(T) Counter**, scrub $T$ up to $396$ to compare the smooth Riemann–von Mangoldt count against all $200$ zeros. 3) In **Mod-4 Prime Race**, track **Chebyshev\'s bias** favoring $p \\equiv 3 \\pmod 4$.',
  theory: {
    heading: 'Zero-Free Regions, Zero Counting & Prime Races',
    paragraphs: [
      'Hadamard and de la Vallée Poussin proved $\\zeta(1 + it) \\neq 0$ using the **Trig Shield** $3 + 4\\cos\\theta + \\cos 2\\theta = 2(1+\\cos\\theta)^2 \\ge 0$. Exponentiating $\\operatorname{Re}\\sum \\Lambda(n)n^{-(\\sigma+it)}$ yields the 3-probe inequality $|\\zeta(\\sigma)^3 \\zeta(\\sigma+it)^4 \\zeta(\\sigma+2it)| \\ge 1$ for $\\sigma > 1$.',
      'Counting zeros in the Critical Strip up to height $T$ obeys the **Riemann–von Mangoldt formula** $N(T) \\approx \\frac{T}{2\\pi}\\ln(\\frac{T}{2\\pi e}) + \\frac{7}{8}$, matching our $200$ verified zeros to within $\\pm 1$.',
      'Splitting primes modulo $4$ via the **Dirichlet $L$-function** $L(s, \\chi_4) = \\sum_{k=0}^{\\infty} \\frac{(-1)^k}{(2k+1)^s}$ reveals **Chebyshev\'s bias**: primes $3 \\pmod 4$ lead $1 \\pmod 4$ for nearly all small $x$ because squares of primes only land in $1 \\pmod 4$.',
    ],
    equations: [
      '3 + 4\\cos\\theta + \\cos 2\\theta = 2(1+\\cos\\theta)^2 \\ge 0',
      '\\left|\\zeta(\\sigma)^3 \\zeta(\\sigma + it)^4 \\zeta(\\sigma + 2it)\\right| \\ge 1 \\quad (\\sigma > 1)',
      'N(T) \\approx \\frac{T}{2\\pi}\\ln\\!\\left(\\frac{T}{2\\pi e}\\right) + \\frac{7}{8}',
    ],
  },
  checkpoint: {
    prompt:
      'In the **Trig Shield** inequality $|\\zeta(\\sigma)^3 \\zeta(\\sigma+it)^4 \\zeta(\\sigma+2it)| \\ge 1$, why does a hypothetical zero at $1 + it$ lead to a contradiction as $\\sigma \\to 1^+$?',
    options: [
      {
        id: 'a',
        label: 'Because a zero at $1+it$ contributes $(\\sigma - 1)^4$ to the product while the pole at $s = 1$ only contributes $(\\sigma - 1)^{-3}$, forcing the product to $0 < 1$.',
        isCorrect: true,
        feedback:
          'Exact! The exponent $4 > 3$ crushes the product to $0$ as $\\sigma \\to 1^+$, violating $\\ge 1$—proving $\\zeta(1+it) \\neq 0$ and sealing the Prime Number Theorem.',
      },
      {
        id: 'b',
        label: 'Because $\\zeta(\\sigma + 2it)$ has a pole at $\\sigma = 1$ that cancels $\\zeta(\\sigma)$.',
        isCorrect: false,
        feedback:
          '$\\zeta(s)$ has only one pole in $\\mathbb{C}$ (at $s = 1$), so $\\zeta(1+2it)$ is finite.',
      },
      {
        id: 'c',
        label: 'Because $3 + 4\\cos\\theta + \\cos 2\\theta$ becomes negative when $t > 14.13$.',
        isCorrect: false,
        feedback:
          '$2(1+\\cos\\theta)^2 \\ge 0$ holds identically for all real $\\theta$.',
      },
    ],
  },
  unbox: {
    chamberCode: 'VI-G',
    title: 'Classical Zero-Free Region & PNT',
    summary:
      'Quantifying the Trig Shield with explicit bounds on $\\zeta\'/\\zeta$ carves out the classical zero-free region $\\sigma > 1 - \\frac{c}{\\ln(|t| + 2)}$, giving the Prime Number Theorem error term $O(x\\exp(-c\\sqrt{\\ln x}))$.',
    tex: '\\sigma > 1 - \\frac{c}{\\ln(|t| + 2)} \\implies \\zeta(\\sigma + it) \\neq 0',
  },
  frontierBridge:
    'The Generalized Riemann Hypothesis extends RH to every Dirichlet $L(s, \\chi)$—and in Acts VII–IX, automorphic $L$-functions and finite-field zeta functions unify all of these into a single framework.',
};
