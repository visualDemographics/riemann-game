import {
  type AtlasActMeta,
  type LessonSpec,
  type PrologueLessonId,
  type PrologueQuizQuestion,
} from './schema.ts';

export const PROLOGUE_QUIZ_QUESTIONS: readonly PrologueQuizQuestion[] = [
  {
    id: 'pq-1',
    targetLesson: '0.1',
    visualKind: 'phase-clocks',
    topic: 'Logarithmic Phase Separation',
    prompt:
      'In the diagram at $t = 6$, the clocks $2^{-it}$ and $3^{-it}$ spin at angular speeds $\\ln 2$ and $\\ln 3$. Why do their hands never synchronize again for any $t > 0$?',
    options: [
      {
        id: 'a',
        label: 'Because $\\ln 3 / \\ln 2$ is irrational, so their phase difference $t \\ln(3/2)$ never hits a nonzero integer multiple of $2\\pi$ at the same time as $2^{-it} = 1$.',
        isCorrect: true,
        feedback:
          'Exact! Since $\\ln 3 / \\ln 2 \\notin \\mathbb{Q}$, the two logarithmic clocks are incommensurable—explaining why $\\zeta(\\frac{1}{2} + it)$ is an aperiodic interference wave.',
      },
      {
        id: 'b',
        label: 'Because $3^{-it}$ shrinks toward the origin while $2^{-it}$ stays on the unit circle.',
        isCorrect: false,
        feedback:
          'Both $2^{-it}$ and $3^{-it}$ have modulus $1$; only a real part $\\sigma > 0$ shrinks the radius.',
      },
      {
        id: 'c',
        label: 'Because $\\ln 2$ and $\\ln 3$ are both negative numbers.',
        isCorrect: false,
        feedback:
          'Both $\\ln 2 \\approx 0.693$ and $\\ln 3 \\approx 1.099$ are positive; the minus sign in $-it\\ln n$ only sets clockwise direction.',
      },
    ],
  },
  {
    id: 'pq-2',
    targetLesson: '0.2',
    visualKind: 'convergence-twin',
    topic: 'Crossing the σ = 1 Barrier',
    prompt:
      'Both curves in the figure sum reciprocals of $n$, yet the blue alternating trajectory $\\sum \\frac{(-1)^{n-1}}{n}$ locks onto $\\ln 2$ while the red harmonic trajectory drifts upward. What makes this conditional convergence work?',
    options: [
      {
        id: 'a',
        label: 'The alternating terms shrink monotonically to $0$, trapping every partial sum inside shrinking brackets around $\\ln 2$.',
        isCorrect: true,
        feedback:
          'Correct! By the alternating series / Dirichlet test, monotonic decay $n^{-\\sigma} \\downarrow 0$ plus bounded $\\pm 1$ oscillation yields conditional convergence for all $\\sigma > 0$.',
      },
      {
        id: 'b',
        label: 'The red curve eventually levels off around $n = 10{,}000$.',
        isCorrect: false,
        feedback:
          'The harmonic series $\\sum \\frac{1}{n} \\sim \\ln N$ grows without bound forever.',
      },
      {
        id: 'c',
        label: 'Alternating signs make $\\sum \\left|\\frac{(-1)^{n-1}}{n}\\right|$ finite.',
        isCorrect: false,
        feedback:
          'Taking absolute values removes the alternating signs and recovers the divergent harmonic series—which is why convergence here is conditional, not absolute.',
      },
    ],
  },
  {
    id: 'pq-3',
    targetLesson: '0.3',
    visualKind: 'fourier-spectrum',
    topic: 'Frequency Spectrum & Jump Sharpness',
    prompt:
      'The bar spectrum shows the odd harmonic amplitudes $|\\hat{f}(\\xi)| \\propto \\frac{1}{2k-1}$ of a square wave. If we strip away the high frequencies ($\\xi \\ge 5$), what happens to the reconstructed step?',
    options: [
      {
        id: 'a',
        label: 'The vertical cliff softens into a gentle slope and wide oscillations remain.',
        isCorrect: true,
        feedback:
          'Yes! High frequencies are what carve sharp discontinuities—just as adding more zeta zeros $\\gamma_k$ sharpens the prime staircase $\\psi(x)$ in Act IV.',
      },
      {
        id: 'b',
        label: 'The step becomes infinitely sharp with zero overshoot.',
        isCorrect: false,
        feedback:
          'Removing high frequencies smooths the signal; sharp jumps require arbitrarily high frequencies.',
      },
      {
        id: 'c',
        label: 'The period of the square wave doubles.',
        isCorrect: false,
        feedback:
          'The fundamental frequency $\\xi = 1$ sets the period; removing $\\xi \\ge 5$ leaves the period unchanged.',
      },
    ],
  },
  {
    id: 'pq-4',
    targetLesson: '0.4',
    visualKind: 'lambda-spikes',
    topic: 'Prime Powers in the von Mangoldt Spectrum',
    prompt:
      'In the $\\Lambda(n)$ impulse plot for $n = 2 \\dots 12$, why do $n = 8$ and $n = 9$ carry nonzero spikes while $n = 6$ and $n = 12$ sit at $0$?',
    options: [
      {
        id: 'a',
        label: 'Because $8 = 2^3$ and $9 = 3^2$ are pure prime powers $p^k$, whereas $6$ and $12$ mix distinct prime factors.',
        isCorrect: true,
        feedback:
          'Spot on: $\\Lambda(n)$ isolates pure prime-power harmonics ($\\ln 2$ at $2, 4, 8$; $\\ln 3$ at $3, 9$), ignoring mixed composites like $6 = 2\\cdot 3$.',
      },
      {
        id: 'b',
        label: 'Because $\\Lambda(n)$ only marks numbers with an odd number of divisors.',
        isCorrect: false,
        feedback:
          '$8$ has $4$ divisors ($1,2,4,8$), yet $\\Lambda(8) = \\ln 2 \\neq 0$ because $8 = 2^3$ is a power of a single prime.',
      },
      {
        id: 'c',
        label: 'Because $6$ and $12$ are multiples of $6$.',
        isCorrect: false,
        feedback:
          '$10 = 2\\cdot 5$ is also $0$ in the plot—the rule is having two or more distinct prime factors.',
      },
    ],
  },
];

export const PROLOGUE_LESSONS: Record<PrologueLessonId, LessonSpec> = {
  '0.1': {
    id: '0.1',
    code: 'Prologue 0.1',
    title: 'The Compass',
    subtitle: 'Polar Rotation & Logarithmic Clocks',
    track: 1,
    narrativeHook:
      'In the complex plane, multiplication is not just scaling—it is rotation. Every prime term in Riemann\'s zeta function hides a tiny spinning clock.',
    explorationPrompt:
      'Scrub the angle $\\theta$ in Polar Mode, then switch to **Logarithmic Clock** and drag $t$ to watch $n^{-it}$ spin at different speeds for $n = 1, 2, 3, 4$.',
    theory: {
      heading: 'Polar Form & Logarithmic Clocks',
      paragraphs: [
        'In **polar form**, any nonzero complex number decomposes into radius $r = |z|$ and angle $\\theta = \\arg(z)$ via $z = r e^{i\\theta} = r(\\cos\\theta + i\\sin\\theta)$.',
        'In the **Logarithmic Clock**, raising a positive integer $n$ to an imaginary power $-it$ yields $n^{-it} = e^{-it \\ln n}$. Its length stays $1$, while its **angular speed** equals $\\ln n$—so larger $n$ spins faster.',
      ],
      equations: [
        'z = r e^{i\\theta} = r(\\cos\\theta + i\\sin\\theta)',
        'n^{-s} = n^{-(\\sigma + it)} = n^{-\\sigma} e^{-it\\ln n}',
      ],
    },
    checkpoint: {
      prompt:
        'As $t$ increases from $0$ to $10$, which vector in the Logarithmic Clock completes more full revolutions?',
      options: [
        {
          id: 'a',
          label: '$n = 1$, because $1$ is the fundamental unit.',
          isCorrect: false,
          feedback:
            'Since $\\ln 1 = 0$, the vector $1^{-it} = 1$ stays completely stationary.',
        },
        {
          id: 'b',
          label: '$n = 4$, because its angular speed $\\ln 4$ is largest.',
          isCorrect: true,
          feedback:
            'Correct: angular speed is $\\ln n$, and $\\ln 4 > \\ln 3 > \\ln 2 > \\ln 1 = 0$.',
        },
        {
          id: 'c',
          label: 'All four spin at the same speed $t$.',
          isCorrect: false,
          feedback:
            'Look at the phase $-t\\ln n$: each integer $n$ scales $t$ by its own logarithm $\\ln n$.',
        },
      ],
    },
    unbox: {
      chamberCode: '0.1-G',
      title: 'Power-Series Origin of Euler\'s Formula',
      summary:
        'Expanding $e^{i\\theta}$ in its convergent Maclaurin series and separating even and odd powers yields $\\cos\\theta + i\\sin\\theta$ identically on $\\mathbb{C}$.',
      tex: 'e^{i\\theta} = \\sum_{k=0}^{\\infty} \\frac{(i\\theta)^k}{k!} = \\sum_{m=0}^{\\infty}\\frac{(-1)^m \\theta^{2m}}{(2m)!} + i\\sum_{m=0}^{\\infty}\\frac{(-1)^m \\theta^{2m+1}}{(2m+1)!}',
    },
    frontierBridge:
      'In Act VIII, substituting $T = q^{-s}$ wraps the vertical line $\\operatorname{Re}(s) = \\frac{1}{2}$ into the Weil circle $|T| = q^{-1/2}$—turning logarithmic clocks into Frobenius eigenvalues.',
  },
  '0.2': {
    id: '0.2',
    code: 'Prologue 0.2',
    title: 'The Infinite Box',
    subtitle: 'Convergence Walls & Alternating Lock-In',
    track: 1,
    narrativeHook:
      'Infinite sums can behave like sealed boxes or runaway ladders. Knowing when alternating signs tame divergence is the secret key to crossing $\\operatorname{Re}(s) = 1$.',
    explorationPrompt:
      'In **Geometric Box**, push $r$ past $1$ to hit the convergence wall. Then switch to **Harmonic vs. Alternating** to compare $\\sum \\frac{1}{n}$ against $\\sum \\frac{(-1)^{n-1}}{n}$.',
    theory: {
      heading: 'Absolute vs. Conditional Convergence',
      paragraphs: [
        'A series $\\sum a_n$ has **absolute convergence** when $\\sum |a_n| < \\infty$. For the geometric series $\\sum_{n=0}^{\\infty} r^n$, this holds if and only if $|r| < 1$ (converging to $\\frac{1}{1-r}$).',
        'A series has **conditional convergence** when $\\sum a_n$ converges as written, yet $\\sum |a_n|$ diverges. The harmonic series $\\sum \\frac{1}{n}$ diverges, whereas its alternating twin $\\eta(1) = \\sum_{n=1}^{\\infty} \\frac{(-1)^{n-1}}{n} = \\ln 2$ converges conditionally.',
      ],
      equations: [
        '\\sum_{n=0}^{\\infty} r^n = \\frac{1}{1-r} \\quad (|r| < 1)',
        '\\sum_{n=1}^{\\infty} \\frac{(-1)^{n-1}}{n} = \\ln 2 \\approx 0.6931',
      ],
    },
    checkpoint: {
      prompt:
        'Which series converges **conditionally** (converges as written, but diverges if you take absolute values)?',
      options: [
        {
          id: 'a',
          label: '$\\sum_{n=0}^{\\infty} (0.5)^n$',
          isCorrect: false,
          feedback:
            'Every term is already positive and $|0.5| < 1$, so it converges absolutely.',
        },
        {
          id: 'b',
          label: '$\\sum_{n=1}^{\\infty} \\frac{(-1)^{n-1}}{n}$',
          isCorrect: true,
          feedback:
            'Exact: it converges to $\\ln 2$, whereas taking absolute values gives the divergent harmonic series $\\sum \\frac{1}{n}$.',
        },
        {
          id: 'c',
          label: '$\\sum_{n=0}^{\\infty} (-1)^n$',
          isCorrect: false,
          feedback:
            'Its partial sums bounce between $1$ and $0$, so it diverges.',
        },
      ],
    },
    unbox: {
      chamberCode: '0.2-G',
      title: 'Dirichlet\'s Test for Conditional Convergence',
      summary:
        'Abel summation by parts shows that $\\sum a_n b_n$ converges whenever partial sums of $a_n$ remain bounded and $b_n \\downarrow 0$ monotonically—the exact mechanism behind $\\eta(s)$ for $\\operatorname{Re}(s) > 0$.',
      tex: '\\sum_{n=1}^{N} a_n b_n = A_N b_N + \\sum_{n=1}^{N-1} A_n (b_n - b_{n+1}), \\quad A_n = \\sum_{k=1}^{n} a_k',
    },
    frontierBridge:
      'In Act IX, convergence over $\\mathbb{R}$ is joined by $p$-adic convergence ($|p^k|_p = p^{-k} \\to 0$), uniting all completions of $\\mathbb{Q}$ in Tate\'s Thesis.',
  },
  '0.3': {
    id: '0.3',
    code: 'Prologue 0.3',
    title: 'The Wave Synthesizer',
    subtitle: 'Harmonics Building a Sharp Step',
    track: 1,
    narrativeHook:
      'Smooth sine waves seem incapable of making a sharp cliff—yet stack enough of them at the right frequencies and a discontinuous staircase emerges.',
    explorationPrompt:
      'Increase the harmonic count $M$ from $1$ to $4$ and toggle **Show Individual Harmonics** to see how odd frequencies sculpt the square step.',
    theory: {
      heading: 'Fourier Series, Orthogonality & The Fourier Transform',
      paragraphs: [
        'A **Fourier series** builds periodic functions out of sine and cosine waves. Because sine harmonics satisfy **orthogonality** ($\\int_{-\\pi}^{\\pi} \\sin(mx)\\sin(nx)\\,dx = 0$ for $m \\neq n$) and the square wave is odd-symmetric, all even harmonics $2kx$ drop out, leaving only odd frequencies $(2k-1)x$.',
        'Extending this idea from periodic waves to the whole real line gives the **Fourier Transform**, which decomposes any signal $f(x)$ into its continuous frequency spectrum $\\hat{f}(\\xi)$—foreshadowing how zeta zeros $\\gamma_k$ act as the frequency spectrum of the prime staircase $\\psi(x)$ in Act IV.',
      ],
      equations: [
        'S_M(x) = \\frac{4}{\\pi} \\sum_{k=1}^{M} \\frac{\\sin((2k-1)x)}{2k-1}',
        '\\hat{f}(\\xi) = \\int_{-\\infty}^{\\infty} f(x)\\,e^{-2\\pi i \\xi x}\\,dx',
        'f(x) = \\int_{-\\infty}^{\\infty} \\hat{f}(\\xi)\\,e^{2\\pi i \\xi x}\\,d\\xi',
      ],
    },
    checkpoint: {
      prompt:
        'Why do we only need odd multiples $(2k-1)x$ to synthesize the symmetric square wave on $[-\\pi, \\pi]$?',
      options: [
        {
          id: 'a',
          label: 'Because even sine harmonics are orthogonal to the odd-symmetric square wave ($\\int_{-\\pi}^{\\pi} \\text{sq}(x)\\sin(2kx)\\,dx = 0$).',
          isCorrect: true,
          feedback:
            'Correct! Half-period symmetry forces all even Fourier sine coefficients to vanish.',
        },
        {
          id: 'b',
          label: 'Because even frequencies have zero derivative at $x = 0$.',
          isCorrect: false,
          feedback:
            'At $x = 0$, $\\frac{d}{dx}\\sin(2kx) = 2k \\neq 0$; the vanishing is due to symmetry over $[0, \\pi]$.',
        },
        {
          id: 'c',
          label: 'Because $\\sin(2x)$ is always positive on $[0, \\pi]$.',
          isCorrect: false,
          feedback:
            '$\\sin(2x)$ changes sign at $x = \\pi/2$, which is precisely why its integral against $+1$ on $[0, \\pi]$ is $0$.',
        },
      ],
    },
    unbox: {
      chamberCode: '0.3-G',
      title: 'The Gibbs Overshoot Constant',
      summary:
        'Even as $M \\to \\infty$, the partial sum $S_M(x)$ overshoots a jump discontinuity by $\\approx 8.95\\%$ of the jump height—governed by the Wilbraham–Gibbs sine integral.',
      tex: '\\lim_{M \\to \\infty} S_M\\!\\left(\\frac{\\pi}{2M}\\right) = \\frac{2}{\\pi} \\int_{0}^{\\pi} \\frac{\\sin t}{t}\\,dt \\approx 1.179',
    },
    frontierBridge:
      'In Act VII, the classical Fourier transform generalizes to the Selberg trace formula on $\\operatorname{SL}_2(\\mathbb{Z})\\backslash\\mathbb{H}$, trading sine waves for hyperbolic Laplace eigenfunctions.',
  },
  '0.4': {
    id: '0.4',
    code: 'Prologue 0.4',
    title: 'The Atomic Sieve',
    subtitle: 'Unique Prime Factorization',
    track: 1,
    narrativeHook:
      'Every integer greater than $1$ has a unique chemical formula built from prime atoms. Without that uniqueness, Euler\'s bridge between primes and $\\zeta(s)$ would collapse.',
    explorationPrompt:
      'Select any integer $n \\in [2, 120]$ to inspect its prime factorization tree and exponent spectrum.',
    theory: {
      heading: 'Unique Factorization & The von Mangoldt Function',
      paragraphs: [
        'By the **Fundamental Theorem of Arithmetic**, every integer $n \\ge 2$ factors uniquely (up to ordering) into prime powers $n = p_1^{a_1} p_2^{a_2} \\cdots p_r^{a_r}$.',
        'The **von Mangoldt function** $\\Lambda(n)$ assigns weight $\\ln p$ whenever $n = p^k$ is a power of a *single* prime, and $0$ if $n$ has two or more distinct prime factors—powering Riemann\'s explicit prime staircase $\\psi(x) = \\sum_{n \\le x} \\Lambda(n)$.',
      ],
      equations: [
        'n = \\prod_{i=1}^{r} p_i^{a_i}, \\qquad \\Lambda(n) = \\begin{cases} \\ln p & n = p^k \\\\ 0 & \\text{otherwise} \\end{cases}',
      ],
    },
    checkpoint: {
      prompt:
        'For $n = 36 = 2^2 \\cdot 3^2$, what is the von Mangoldt weight $\\Lambda(36)$?',
      options: [
        {
          id: 'a',
          label: '$\\ln 2 + \\ln 3$',
          isCorrect: false,
          feedback:
            '$\\Lambda(n)$ is nonzero only for powers of a *single* prime $p^k$; $36$ is divisible by two distinct primes.',
        },
        {
          id: 'b',
          label: '$0$',
          isCorrect: true,
          feedback:
            'Exact: $36 = 2^2 \\cdot 3^2$ is not a single prime power $p^k$, so $\\Lambda(36) = 0$.',
        },
        {
          id: 'c',
          label: '$2\\ln 6$',
          isCorrect: false,
          feedback:
            '$6$ is composite, so $36 = 6^2$ is not a prime power.',
        },
      ],
    },
    unbox: {
      chamberCode: '0.4-G',
      title: 'Euclid\'s Lemma & Uniqueness',
      summary:
        'Existence follows by strong induction, while uniqueness rests on Euclid\'s Lemma: if a prime $p$ divides $ab$, then $p \\mid a$ or $p \\mid b$ (proved via Bézout\'s identity).',
      tex: 'p \\mid ab \\text{ and } \\gcd(p, a) = 1 \\implies \\exists u, v \\in \\mathbb{Z}:\\; up + va = 1 \\implies p \\mid b',
    },
    frontierBridge:
      'In Act IX, each prime $p$ defines an independent $p$-adic absolute value $|x|_p$, turning $\\operatorname{Spec}(\\mathbb{Z})$ into an arithmetic curve whose places satisfy $\\prod_{p \\le \\infty} |x|_p = 1$.',
  },
};

export const ATLAS_ACTS: readonly AtlasActMeta[] = [
  {
    act: 1,
    roman: 'Act I',
    title: 'The Rigid Canvas',
    subtitle: 'Conformal geometry, harmonic saddles & the Identity Theorem',
    track: 1,
    unboxChamber: { code: 'I-G', title: 'The Winding Lasso (Cauchy & Argument Principle)' },
  },
  {
    act: 2,
    roman: 'Act II',
    title: 'Breaking Through the Wall',
    subtitle: 'Analytic continuation via Γ(s) and Dirichlet η(s)',
    track: 1,
    unboxChamber: { code: 'II-G', title: 'The Branch-Cut Dodger (Hankel Keyhole)' },
  },
  {
    act: 3,
    roman: 'Act III',
    title: 'The Mirror and the Ghosts',
    subtitle: 'Functional symmetry ξ(s) = ξ(1 − s) & the Critical Strip',
    track: 1,
    unboxChamber: { code: 'III-G', title: 'The Time-Inversion Splitter (Jacobi θ)' },
  },
  {
    act: 4,
    roman: 'Act IV',
    title: 'The Prime Synthesizer',
    subtitle: 'Euler product, −ζ′/ζ & the Hero Prime Staircase Tuner',
    track: 1,
    unboxChamber: { code: 'IV-G', title: 'Perron Contour Sweeper (Hadamard)' },
  },
  {
    act: 5,
    roman: 'Act V',
    title: 'The Unsolved Frontier',
    subtitle: 'Hermitian level repulsion & GUE pair correlation',
    track: 1,
  },
  {
    act: 6,
    roman: 'Act VI',
    title: 'Pushing Back the Wall',
    subtitle: 'Trig Shield, N(T) counter & Dirichlet L(s, χ₄) prime race',
    track: 2,
  },
  {
    act: 7,
    roman: 'Act VII',
    title: 'Hyperbolic Drums & Trace Formula',
    subtitle: 'Modular orbifold geodesics & Selberg spectral duality',
    track: 3,
  },
  {
    act: 8,
    roman: 'Act VIII',
    title: 'The Twin World Where RH Is Solved',
    subtitle: 'Frobenius eigenvalues over finite fields & Weil circles',
    track: 3,
  },
  {
    act: 9,
    roman: 'Act IX',
    title: 'The Missing Geometry of ℤ',
    subtitle: 'Adelic product formula, Tate\'s Thesis & the 𝔽₁ bottleneck',
    track: 3,
  },
];
