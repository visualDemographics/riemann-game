import type { LessonSpec } from './schema.ts';

export const ACT_7_LESSON: LessonSpec = {
  id: 'act-7',
  code: 'ACT VII',
  title: 'Hyperbolic Drums & The Selberg Trace',
  subtitle: 'Closed geodesics on a negatively curved surface mimic prime powers',
  track: 3,
  narrativeHook:
    'On a flat drum, eigenvalues tell you the area. On a hyperbolic surface of constant negative curvature, the Selberg trace formula relates the spectrum of the Laplacian directly to the lengths of closed geodesics — an exact geometric twin of the Weil explicit formula for primes.',
  explorationPrompt:
    'Toggle between the upper half-plane H and the Poincaré disk D, reduce points into the modular fundamental domain, and sweep the matrix trace tr(A) to see how primitive geodesic lengths l_P = 2 arccosh(tr(A)/2) behave like ln p.',
  theory: {
    heading: 'Hyperbolic Geometry & The Selberg Trace',
    paragraphs: [
      'The **Poincaré upper half-plane** $\\mathbb{H} = \\{z = x + iy : y > 0\\}$ carries the hyperbolic metric $ds^2 = (dx^2 + dy^2)/y^2$. Via the **Cayley transform** $w = (z - i)/(z + i)$, $\\mathbb{H}$ is isometric to the **Poincaré disk** $\\mathbb{D} = \\{|w| < 1\\}$, where geodesics are circular arcs orthogonal to the boundary.',
      'The modular group $\\mathrm{PSL}(2,\\mathbb{Z})$ acts on $\\mathbb{H}$ by fractional linear transformations, folding the plane into the **modular fundamental domain** $\\mathcal{F} = \\{|z| \\ge 1,\\, |\\mathrm{Re}(z)| \\le 1/2\\}$ using shifts $T(z)=z+1$ and inversions $S(z)=-1/z$.',
      'Hyperbolic matrices $A \\in \\mathrm{SL}(2,\\mathbb{Z})$ with $|\\operatorname{tr}(A)| > 2$ fix a **closed geodesic** of **primitive length** $\\ell_P = 2\\operatorname{arccosh}(|\\operatorname{tr}(A)|/2)$ and **norm** $N(P) = e^{\\ell_P}$.',
      'The **Selberg trace formula** equates a sum over eigenvalues $\\lambda_n = 1/4 + r_n^2$ of the hyperbolic Laplacian to a sum over primitive geodesics, matching the **Spectral Rosetta Stone**: $\\ln p \\leftrightarrow \\ell_P$, $p^k \\leftrightarrow N(P)^k$, and $\\gamma_n \\leftrightarrow r_n$.',
    ],
    equations: [
      'w = \\frac{z - i}{z + i}, \\qquad ds_{\\mathbb{H}}^2 = \\frac{dx^2 + dy^2}{y^2}',
      '\\ell_P = 2\\operatorname{arccosh}\\!\\left(\\frac{|\\operatorname{tr}(A)|}{2}\\right), \\qquad N(P) = e^{\\ell_P}',
    ],
  },
  checkpoint: {
    prompt:
      'In the Selberg trace formula for a hyperbolic surface, which geometric quantity plays the exact role of $\\ln p$ in the prime explicit formula?',
    options: [
      {
        id: 'a',
        label: 'The primitive closed geodesic length $\\ell_P$',
        isCorrect: true,
        feedback:
          'Exactly right. Since $N(P) = e^{\\ell_P}$ mirrors a prime $p$, its logarithm $\\ell_P = \\ln N(P)$ mirrors $\\ln p$ in the explicit formula.',
      },
      {
        id: 'b',
        label: 'The Euclidean radius of the Poincaré disk',
        isCorrect: false,
        feedback:
          'The Poincaré disk $\\mathbb{D}$ always has Euclidean radius $1$; it is a coordinate model, not a dynamical invariant of a hyperbolic matrix.',
      },
      {
        id: 'c',
        label: 'The imaginary part of the Cayley transform',
        isCorrect: false,
        feedback:
          'The Cayley transform $w = (z-i)/(z+i)$ maps $\\mathbb{H} \\to \\mathbb{D}$, whereas $\\ell_P$ is the intrinsic geodesic length.',
      },
    ],
  },
  unbox: {
    chamberCode: 'CHAMBER VII-G',
    title: 'Selberg Zeta Function & Why RH Holds Here',
    summary:
      'Selberg defined $Z(s) = \\prod_{P} \\prod_{k=0}^{\\infty} (1 - N(P)^{-(s+k)})$. Because the hyperbolic Laplacian $\\Delta_{\\mathbb{H}}$ is genuinely self-adjoint on $L^2(\\Gamma \\backslash \\mathbb{H})$ with eigenvalues $\\lambda_n = s_n(1-s_n) \\ge 1/4$, all nontrivial zeros $s_n = 1/2 + ir_n$ automatically satisfy $\\operatorname{Re}(s_n) = 1/2$.',
    tex: 'Z(s) = \\prod_{\\{P\\}} \\prod_{k=0}^{\\infty} \\left(1 - N(P)^{-(s+k)}\\right), \\qquad \\lambda_n = \\frac{1}{4} + r_n^2',
  },
  frontierBridge:
    'Selberg proved the Riemann Hypothesis for hyperbolic surfaces because a self-adjoint Laplacian already exists there. Next, we turn to finite fields, where Weil proved RH using algebraic geometry.',
};

export const ACT_8_LESSON: LessonSpec = {
  id: 'act-8',
  code: 'ACT VIII',
  title: 'Frobenius Radar & Finite Fields',
  subtitle: 'Weil proved the Riemann Hypothesis over finite fields using Frobenius eigenvalues',
  track: 3,
  narrativeHook:
    'Over a finite field F_q, an elliptic curve has a finite number of points N_1. Hasse and Weil proved that the error N_1 - (q + 1) is controlled by two complex conjugate Frobenius eigenvalues sitting dead on the circle |alpha| = sqrt(q) — the finite-field Riemann Hypothesis.',
  explorationPrompt:
    'Choose a prime q in {5, 7, 11, 13} and sweep coefficients a, b of y^2 = x^3 + ax + b (mod q). Watch the Frobenius eigenvalues alpha_1, alpha_2 lock onto the Hasse-Weil circle |z| = sqrt(q) and map to Re(s) = 1/2 under T = q^{-s}.',
  theory: {
    heading: 'Elliptic Curves & The Hasse-Weil Theorem',
    paragraphs: [
      'A **smooth Weierstrass curve** $E: y^2 = x^3 + ax + b$ over $\\mathbb{F}_q$ (with discriminant $4a^3 + 27b^2 \\not\\equiv 0 \\pmod q$) has $N_1 = |E(\\mathbb{F}_q)|$ projective points, including the point at infinity.',
      'The **Frobenius trace** is $a_q = q + 1 - N_1$. **Hasse’s theorem** bounds this defect by $|a_q| \\le 2\\sqrt{q}$, which means the **local zeta polynomial** $P_1(T) = 1 - a_q T + q T^2$ has complex conjugate roots $\\alpha_1, \\alpha_2$ satisfying $|\\alpha_1| = |\\alpha_2| = \\sqrt{q}$.',
      'Under the **conformal change of variables** $T = q^{-s}$, the **Weil circle** $|\\alpha| = \\sqrt{q}$ (or $|T| = q^{-1/2}$) maps directly onto the **critical line** $\\operatorname{Re}(s) = 1/2$, establishing the Riemann Hypothesis for $Z(E/\\mathbb{F}_q, T)$.',
    ],
    equations: [
      'a_q = q + 1 - |E(\\mathbb{F}_q)|, \\qquad |a_q| \\le 2\\sqrt{q}',
      'P_1(T) = 1 - a_q T + qT^2 = (1 - \\alpha_1 T)(1 - \\alpha_2 T), \\qquad |\\alpha_i| = \\sqrt{q}',
    ],
  },
  checkpoint: {
    prompt:
      'Under the conformal substitution $T = q^{-s}$, what does the finite-field Riemann Hypothesis condition $|\\alpha| = \\sqrt{q}$ (equivalently $|T| = q^{-1/2}$) correspond to in the $s$-plane?',
    options: [
      {
        id: 'a',
        label: 'The critical line $\\operatorname{Re}(s) = 1/2$',
        isCorrect: true,
        feedback:
          'Correct! Since $|q^{-s}| = q^{-\\operatorname{Re}(s)}$, setting $q^{-\\operatorname{Re}(s)} = q^{-1/2}$ forces $\\operatorname{Re}(s) = 1/2$.',
      },
      {
        id: 'b',
        label: 'The trivial zero line $\\operatorname{Im}(s) = 0$',
        isCorrect: false,
        feedback:
          'The modulus $|q^{-s}| = q^{-\\operatorname{Re}(s)}$ depends only on $\\operatorname{Re}(s)$; $\\operatorname{Im}(s)$ controls the phase angle on the circle.',
      },
      {
        id: 'c',
        label: 'The pole at $s = 1$',
        isCorrect: false,
        feedback:
          'The pole of $Z(E/\\mathbb{F}_q, T)$ at $T = q^{-1}$ corresponds to $s = 1$, whereas the numerator zeros sit at $|T| = q^{-1/2}$.',
      },
    ],
  },
  unbox: {
    chamberCode: 'CHAMBER VIII-G',
    title: 'Grothendieck Lefschetz Trace & Etale Cohomology',
    summary:
      'Weil conjectured that point counts $N_r = |E(\\mathbb{F}_{q^r})|$ come from alternating traces of Frobenius acting on cohomology: $N_r = 1 - (\\alpha_1^r + \\alpha_2^r) + q^r$. Deligne (1974) completed the proof of the Weil conjectures for all smooth projective varieties.',
    tex: 'Z(E/\\mathbb{F}_q, T) = \\frac{1 - a_q T + qT^2}{(1 - T)(1 - qT)}, \\qquad N_r = q^r + 1 - (\\alpha_1^r + \\alpha_2^r)',
  },
  frontierBridge:
    'Weil’s proof worked because a curve over F_q has a genuine geometry: the self-product C x_{F_q} C. Why can we not simply copy that proof for the integers Z?',
};

export const ACT_9_LESSON: LessonSpec = {
  id: 'act-9',
  code: 'ACT IX',
  title: 'Adeles & The Missing Spec(Z) x Spec(Z)',
  subtitle: 'All primes p and infinity balance in the adelic product formula — yet Spec(Z) lacks a base field',
  track: 3,
  narrativeHook:
    'Every rational number x != 0 is measured simultaneously by the real absolute value |x|_inf and by p-adic norms |x|_p for every prime p. Their exact product is always 1. Yet when we try to imitate Weil’s intersection proof for Z, we hit the deepest wall in modern mathematics.',
  explorationPrompt:
    'Adjust the rational number x = num / den or pick a preset to watch its 2-adic, 3-adic, 5-adic, and Archimedean valuations balance to an exact BigInt product of 1/1. Then toggle the geometric comparison between C x_{F_q} C and Spec(Z).',
  theory: {
    heading: 'The Adelic Product Formula & The Missing Base',
    paragraphs: [
      'For any prime $p$ and nonzero rational $x = p^v (a/b)$ with $p \\nmid a, b$, the $p$-adic **valuation** is $v_p(x) = v$ and the $p$-adic **absolute value** is $|x|_p = p^{-v_p(x)}$. Large powers of $p$ are $p$-adically tiny.',
      'Combining all **non-Archimedean** places $p$ with the **Archimedean** absolute value $|x|_\\infty = |x|$ yields the **adelic product formula**: $\\prod_{p \\le \\infty} |x|_p = 1$ for every $x \\in \\mathbb{Q}^\\times$.',
      'In Tate’s thesis, the functional equation of $\\xi(s)$ arises naturally via Fourier analysis on the **adele ring** $\\mathbb{A}_{\\mathbb{Q}}$.',
      'Why does Weil’s proof still fail for $\\zeta(s)$? A curve $C$ over $\\mathbb{F}_q$ has a **base field** $\\mathbb{F}_q$, so $C \\times_{\\mathbb{F}_q} C$ is a $2$-dimensional surface with an intersection theory. By contrast, $\\operatorname{Spec}(\\mathbb{Z})$ has no classical base field — only the elusive **field with one element** $\\mathbb{F}_1$ — so $\\operatorname{Spec}(\\mathbb{Z}) \\times_{\\operatorname{Spec}(\\mathbb{Z})} \\operatorname{Spec}(\\mathbb{Z})$ collapses back to $\\operatorname{Spec}(\\mathbb{Z})$.',
    ],
    equations: [
      '|x|_p = p^{-v_p(x)}, \\qquad \\prod_{p \\le \\infty} |x|_p = |x|_\\infty \\prod_{p} |x|_p = 1',
      'C \\times_{\\mathbb{F}_q} C \\;\\;(\\text{2D surface}) \\quad\\text{vs.}\\quad \\operatorname{Spec}(\\mathbb{Z}) \\times_{\\mathbb{Z}} \\operatorname{Spec}(\\mathbb{Z}) \\cong \\operatorname{Spec}(\\mathbb{Z})',
    ],
  },
  checkpoint: {
    prompt:
      'What is the fundamental geometric obstruction that prevents us from directly copying Weil’s finite-field proof to $\\operatorname{Spec}(\\mathbb{Z})$?',
    options: [
      {
        id: 'a',
        label:
          '$\\operatorname{Spec}(\\mathbb{Z})$ has no classical base field $\\mathbb{F}_1$, so its self-product over $\\mathbb{Z}$ collapses back to $1$ dimension',
        isCorrect: true,
        feedback:
          'Exactly right. Weil’s proof uses the intersection pairing on the $2$-dimensional surface $C \\times_{\\mathbb{F}_q} C$, which collapses for $\\operatorname{Spec}(\\mathbb{Z})$ without a base below $\\mathbb{Z}$.',
      },
      {
        id: 'b',
        label: 'The $p$-adic absolute value violates the triangle inequality',
        isCorrect: false,
        feedback:
          'In fact, $|x|_p$ satisfies the stronger ultrametric inequality $|x + y|_p \\le \\max(|x|_p, |y|_p)$.',
      },
      {
        id: 'c',
        label: 'The adelic product $\\prod_{p \\le \\infty} |x|_p$ diverges for fractions',
        isCorrect: false,
        feedback:
          'For every $x \\in \\mathbb{Q}^\\times$, only finitely many $|x|_p \\ne 1$, and the finite product is always identically $1$.',
      },
    ],
  },
  unbox: {
    chamberCode: 'CHAMBER IX-G',
    title: 'Connes Noncommutative Geometry & F_1 Frontier',
    summary:
      'Alain Connes reformulated the explicit formula as a trace on the noncommutative adele class space $\\mathbb{A}_{\\mathbb{Q}} / \\mathbb{Q}^\\times$, while Borger, Soulé, and Kurokawa seek a rigorous geometry over the field with one element $\\mathbb{F}_1$ to build $\\operatorname{Spec}(\\mathbb{Z}) \\times_{\\mathbb{F}_1} \\operatorname{Spec}(\\mathbb{Z})$.',
    tex: '\\operatorname{Spec}(\\mathbb{Z}) \\times_{\\mathbb{F}_1} \\operatorname{Spec}(\\mathbb{Z}) \\;\\stackrel{?}{\\longrightarrow}\\; \\text{Positivity via Intersection}',
  },
  frontierBridge:
    'You have traced the full arc from Riemann’s 1859 memoir to the modern frontier: analytic continuation, prime waves, Hilbert-Pólya spectra, Selberg’s hyperbolic surfaces, Weil’s Frobenius radar, and the adelic F_1 horizon.',
};
