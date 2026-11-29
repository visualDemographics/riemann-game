import { type LessonSpec } from './schema.ts';

export const ACT_3_LESSON: LessonSpec = {
  id: 'act-3',
  code: 'Act III',
  title: 'The Mirror and the Ghosts',
  subtitle: 'Functional Symmetry ξ(s) = ξ(1 − s) & The Critical Strip',
  track: 1,
  narrativeHook:
    'In Act II we crossed the wall $\\operatorname{Re}(s) = 1$, but $\\zeta(s)$ looks lopsided across the complex plane. Multiply by its missing archimedean twin $\\pi^{-s/2}\\Gamma(s/2)$, and a hidden mirror snaps into focus along $\\operatorname{Re}(s) = \\frac{1}{2}$.',
  explorationPrompt:
    '1) In **ξ(s) Mirror Fold**, click **Fold Plane** to reflect $s$ across $\\operatorname{Re}(s) = \\frac{1}{2}$ onto $1-s$. 2) In **Trivial-Zero X-Ray**, toggle the X-ray to see $\\Gamma(1-s)$ cancel positive even zeros of $\\sin(\\frac{\\pi s}{2})$. 3) In **Critical Strip & Quartet**, nudge $\\delta_\\sigma > 0$ to see why off-line zeros must split into 4-tuples.',
  theory: {
    heading: 'Completed Symmetry & The Critical Strip',
    paragraphs: [
      'Riemann defined the **completed zeta function** $\\xi(s) = \\frac{1}{2}s(s-1)\\pi^{-s/2}\\Gamma(s/2)\\zeta(s)$, which removes the pole at $s = 1$ and the trivial zeros, yielding the exact **functional equation** $\\xi(s) = \\xi(1 - s)$ centered on the **critical line** $\\operatorname{Re}(s) = \\frac{1}{2}$.',
      'In $\\zeta(s) = 2^s\\pi^{s-1}\\sin(\\frac{\\pi s}{2})\\Gamma(1-s)\\zeta(1-s)$, $\\sin(\\frac{\\pi s}{2})$ vanishes at every even integer. At $s = 2, 4, 6, \\dots$, the poles of $\\Gamma(1-s)$ cancel those zeros—leaving only $s = -2, -4, -6, \\dots$ as **trivial zeros**.',
      'All remaining non-trivial zeros $\\rho = \\sigma_0 + i\\gamma$ live inside the **Critical Strip** $0 < \\operatorname{Re}(s) < 1$. Mirror symmetry $\\xi(s) = \\xi(1-s)$ plus conjugation $\\overline{\\xi(s)} = \\xi(\\bar{s})$ forces any off-line zero ($\\sigma_0 \\neq \\frac{1}{2}$) into a **zero quartet** $(\\sigma_0 \\pm i\\gamma, (1-\\sigma_0) \\pm i\\gamma)$.',
    ],
    equations: [
      '\\xi(s) = \\frac{1}{2}s(s-1)\\pi^{-s/2}\\Gamma\\!\\left(\\frac{s}{2}\\right)\\zeta(s)',
      '\\xi(s) = \\xi(1 - s)',
    ],
  },
  checkpoint: {
    prompt:
      'In the functional equation $\\zeta(s) = 2^s\\pi^{s-1}\\sin(\\frac{\\pi s}{2})\\Gamma(1-s)\\zeta(1-s)$, why is $\\zeta(2) = \\frac{\\pi^2}{6} \\neq 0$ even though $\\sin(\\frac{\\pi \\cdot 2}{2}) = \\sin(\\pi) = 0$?',
    options: [
      {
        id: 'a',
        label: 'Because $\\Gamma(1 - s)$ has a simple pole at $s = 2$ ($\\Gamma(-1) = \\infty$), cancelling the zero of $\\sin(\\frac{\\pi s}{2})$.',
        isCorrect: true,
        feedback:
          'Exact! At positive even integers $s = 2k$, $\\sin(\\frac{\\pi s}{2}) \\to 0$ is cancelled by $\\Gamma(1 - 2k) \\to \\infty$. Only negative even integers $-2, -4, -6, \\dots$ survive as trivial zeros.',
      },
      {
        id: 'b',
        label: 'Because $\\zeta(1 - 2) = \\zeta(-1) = \\infty$ cancels the zero.',
        isCorrect: false,
        feedback:
          '$\\zeta(-1) = -\\frac{1}{12}$ is finite; the pole cancelling $\\sin(\\pi) = 0$ comes from $\\Gamma(1 - s)$ at $1 - s = -1$.',
      },
      {
        id: 'c',
        label: 'Because the functional equation only holds for $\\operatorname{Re}(s) < 1$.',
        isCorrect: false,
        feedback:
          'By the Identity Theorem, the functional equation holds meromorphically on the entire complex plane $\\mathbb{C}$.',
      },
    ],
  },
  unbox: {
    chamberCode: 'III-G',
    title: 'The Time-Inversion Splitter (Jacobi θ)',
    summary:
      'Applying Poisson summation to the Gaussian heat kernel $\\theta(t) = \\sum_{n\\in\\mathbb{Z}} e^{-\\pi n^2 t}$ yields $\\theta(1/t) = \\sqrt{t}\\,\\theta(t)$, which splits the Mellin integral of $\\xi(s)$ into manifestly $s \\leftrightarrow 1-s$ symmetric halves.',
    tex: '\\theta(1/t) = \\sqrt{t}\\,\\theta(t), \\qquad \\theta(t) = \\sum_{n=-\\infty}^{\\infty} e^{-\\pi n^2 t}',
  },
  frontierBridge:
    'In Act VIII, Weil\'s functional equation for curves over $\\mathbb{F}_q$ reflects $T \\leftrightarrow 1/(qT)$, and in Act IX Tate derives $\\xi(s) = \\xi(1-s)$ in one stroke via adelic Poisson summation.',
};

export const ACT_4_LESSON: LessonSpec = {
  id: 'act-4',
  code: 'Act IV',
  title: 'The Prime Synthesizer',
  subtitle: 'Euler Product, −ζ′/ζ & The Hero Prime Staircase Tuner',
  track: 1,
  narrativeHook:
    'So far we have studied $\\zeta(s)$ without mentioning primes. Now Euler\'s factorization turns $\\zeta(s)$ into a prism of primes—and each non-trivial zero $\\rho_k = \\sigma_0 + i\\gamma_k$ becomes a pure musical harmonic reconstructing the prime staircase.',
  explorationPrompt:
    '1) In **Euler Sieve & −ζ′/ζ**, toggle primes to build $\\zeta(2)$, then switch to the **Resonance Bridge** to see $-\\zeta\'/\\zeta$ spike at $\\gamma_k$. 2) In the **Hero Prime Staircase Tuner**, scrub $N$ from $0$ to $200$ zeros, toggle **Isolate Single Zero Wave**, and drag the **Sabotage Slider** $\\sigma_1$ off $0.50$.',
  theory: {
    heading: 'From Euler\'s Product to the Explicit Formula',
    paragraphs: [
      'Unique prime factorization gives the **Euler product** $\\zeta(s) = \\prod_{p} (1 - p^{-s})^{-1}$ for $\\operatorname{Re}(s) > 1$. Taking the **logarithmic derivative** converts the infinite product into a sum over prime powers weighted by the von Mangoldt function: $-\\frac{\\zeta\'(s)}{\\zeta(s)} = \\sum_{n=1}^{\\infty} \\Lambda(n) n^{-s}$, while turning every silent zero $\\rho_k$ of $\\zeta(s)$ into a loud simple pole with residue $+1$.',
      'Integrating term-by-term yields **Riemann\'s Explicit Formula** for the **Chebyshev prime staircase** $\\psi(x) = \\sum_{n \\le x} \\Lambda(n)$: a smooth main trend $x$ minus a Fourier-like superposition of waves $-\\frac{x^\\rho}{\\rho} - \\frac{x^{\\bar{\\rho}}}{\\bar{\\rho}}$.',
      'Each conjugate pair oscillates at logarithmic frequency $\\gamma_k$ inside an amplitude envelope $x^{\\sigma_0}$. The Riemann Hypothesis ($\\sigma_0 = \\frac{1}{2}$ for all $\\rho_k$) keeps every prime-error wave bounded by $O(\\sqrt{x}\\ln^2 x)$.',
    ],
    equations: [
      '\\zeta(s) = \\prod_{p} \\frac{1}{1 - p^{-s}}, \\qquad -\\frac{\\zeta\'(s)}{\\zeta(s)} = \\sum_{n=1}^{\\infty} \\Lambda(n)n^{-s}',
      '\\psi(x) = x - \\sum_{\\rho} \\frac{x^{\\rho}}{\\rho} - \\ln(2\\pi) - \\frac{1}{2}\\ln(1 - x^{-2})',
    ],
  },
  checkpoint: {
    prompt:
      'In the Hero Prime Staircase Tuner, what happens when you drag the Sabotage Slider for the first zero off the critical line to $\\operatorname{Re}(\\rho_1) = 0.85$?',
    options: [
      {
        id: 'a',
        label: 'Its harmonic wave grows with envelope $x^{0.85} \\gg \\sqrt{x}$, creating a rogue oscillation that overwhelms the prime staircase.',
        isCorrect: true,
        feedback:
          'Exact! Moving even one zero to $\\sigma_0 = 0.85$ injects an $O(x^{0.85})$ error wave—demonstrating why RH ($\\sigma_0 = \\frac{1}{2}$) is equivalent to optimal $\\sqrt{x}$ prime regularity.',
      },
      {
        id: 'b',
        label: 'The wave disappears completely because $x^{0.85}$ decays faster than $x^{0.5}$.',
        isCorrect: false,
        feedback:
          'For $x > 1$, $x^{0.85}$ grows *much faster* than $x^{0.5} = \\sqrt{x}$.',
      },
      {
        id: 'c',
        label: 'The staircase shifts downward by a constant $\\ln(2\\pi)$ without changing its oscillation amplitude.',
        isCorrect: false,
        feedback:
          'Changing $\\sigma_0 = \\operatorname{Re}(\\rho_1)$ alters the radial growth factor $x^{\\sigma_0}$ multiplying the cosine wave.',
      },
    ],
  },
  unbox: {
    chamberCode: 'IV-G',
    title: 'Perron Contour Sweeper (Hadamard)',
    summary:
      'Perron\'s formula expresses $\\psi(x)$ as a vertical Bromwich integral of $-\\frac{\\zeta\'(s)}{\\zeta(s)}\\frac{x^s}{s}$. Sweeping the line $\\operatorname{Re}(s) = c$ leftward harvests residues at $s = 1$, non-trivial zeros $\\rho_k$, $s = 0$, and trivial zeros $-2n$.',
    tex: '\\psi(x) = \\frac{1}{2\\pi i} \\int_{c-i\\infty}^{c+i\\infty} \\!\\left(-\\frac{\\zeta\'(s)}{\\zeta(s)}\\right)\\frac{x^s}{s}\\,ds',
  },
  frontierBridge:
    'In Act VII, the Selberg trace formula mirrors Riemann\'s Explicit Formula: prime powers $p^k$ correspond to primitive closed hyperbolic geodesics, and zeta zeros $\\gamma_k$ correspond to Laplacian eigenvalues.',
};
