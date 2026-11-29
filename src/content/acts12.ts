import { type LessonSpec } from './schema.ts';

export const ACT_1_LESSON: LessonSpec = {
  id: 'act-1',
  code: 'Act I',
  title: 'The Rigid Canvas',
  subtitle: 'Conformal Geometry, Harmonic Saddles & The Identity Theorem',
  track: 1,
  narrativeHook:
    'Real-variable curves are infinitely flexible—you can bend a smooth curve past $x = 1$ however you like. Complex analytic functions are crystalline: preserve $90^\\circ$ angles everywhere, and a single patch locks the entire plane.',
  explorationPrompt:
    '1) In **Conformal Protractor**, scrub $\\tau$ from $0$ to $1$ and snap $z_0$ to $0$ to see $90^\\circ$ angles double to $180^\\circ$. 2) In **3D Harmonic Saddle**, toggle between $\\operatorname{Re}(z^2 + c)$ and $|z^2 + c|$. 3) In **Identity Fog Lock**, contrast a floppy real spline with a rigid analytic grid.',
  theory: {
    heading: 'Analytic Rigidity & Maximum Modulus',
    paragraphs: [
      'A complex differentiable function $f(z) = u(x,y) + i v(x,y)$ satisfies the Cauchy–Riemann equations and acts as a **conformal map** (angle-preserving) wherever $f\'(z) \\neq 0$. At critical points like $z_0 = 0$ for $w = z^2$, angles double.',
      'Its real part $u = \\operatorname{Re}(z^2 + c)$ is a **harmonic function** ($\\nabla^2 u = 0$), forming a pure saddle with no interior peaks or valleys. By contrast, $|z^2 + c|$ is a subharmonic modulus tent: by the **Maximum Modulus Principle**, it has no interior peaks, and every interior minimum must touch sea level $|f(z)| = 0$.',
      'By the **Identity Theorem**, if two analytic functions agree on any small curve or open patch, they must agree everywhere they extend—meaning analytic continuation past $\\operatorname{Re}(s) = 1$ is completely unique.',
    ],
    equations: [
      'w = z^2, \\qquad \\frac{\\partial u}{\\partial x} = \\frac{\\partial v}{\\partial y}, \\quad \\frac{\\partial u}{\\partial y} = -\\frac{\\partial v}{\\partial x}',
      '\\nabla^2 u = \\frac{\\partial^2 u}{\\partial x^2} + \\frac{\\partial^2 u}{\\partial y^2} = 0',
    ],
  },
  checkpoint: {
    prompt:
      'Why does the **Identity Theorem** guarantee that extending $\\zeta(s)$ past $\\operatorname{Re}(s) = 1$ produces a single unique function rather than many valid choices?',
    options: [
      {
        id: 'a',
        label: 'Because any analytic continuation must preserve local $90^\\circ$ conformal rigidity, locking values across the whole domain from the $\\operatorname{Re}(s) > 1$ patch.',
        isCorrect: true,
        feedback:
          'Exact! Unlike floppy $C^\\infty$ real splines, analytic functions are rigid crystals determined uniquely by any open region or convergent sequence.',
      },
      {
        id: 'b',
        label: 'Because $|\\zeta(s)|$ has a local maximum at $s = 1$ that pins the rest of the plane.',
        isCorrect: false,
        feedback:
          'By the Maximum Modulus Principle, analytic functions never have interior maxima—and $s = 1$ is a pole where $|\\zeta(s)| \\to \\infty$.',
      },
      {
        id: 'c',
        label: 'Because the Dirichlet series $\\sum n^{-s}$ actually converges everywhere once you reorder its terms.',
        isCorrect: false,
        feedback:
          'Reordering cannot make $\\sum n^{-s}$ converge for $\\operatorname{Re}(s) \\le 1$; analytic continuation replaces the formula while preserving the unique analytic function.',
      },
    ],
  },
  unbox: {
    chamberCode: 'I-G',
    title: 'The Winding Lasso (Argument Principle)',
    summary:
      'Sweeping a closed loop $\\gamma$ around zeros and poles of $f(z)$ measures the net phase change $\\Delta \\arg f(\\gamma) = 2\\pi(Z - P)$ via the logarithmic derivative.',
    tex: '\\frac{1}{2\\pi i} \\oint_{\\gamma} \\frac{f\'(z)}{f(z)}\\,dz = Z - P',
  },
  frontierBridge:
    'In Acts VII and VIII, counting zeros inside a contour via the Argument Principle powers both the Selberg trace formula on $\\operatorname{SL}_2(\\mathbb{Z})\\backslash\\mathbb{H}$ and Weil\'s zeta function over $\\mathbb{F}_q$.',
};

export const ACT_2_LESSON: LessonSpec = {
  id: 'act-2',
  code: 'Act II',
  title: 'Breaking Through the Wall',
  subtitle: 'Analytic Continuation via Γ(s) and Dirichlet η(s)',
  track: 1,
  narrativeHook:
    'The **Dirichlet series** $\\zeta(s) = \\sum_{n=1}^{\\infty} n^{-s}$ slams into a divergence wall at $\\operatorname{Re}(s) = 1$. Yet the Identity Theorem promises a unique continuation hiding on the left—if we can only build a bridge.',
  explorationPrompt:
    '1) In **Spiral Arm**, drag $\\sigma \\le 1$ to watch $\\zeta$ diverge while alternating $\\eta(s)$ coils cleanly inward. 2) In **Γ(x+1) Inspector**, inspect $(\\frac{1}{2})! \\approx 0.886$ and $(-\\frac{1}{2})! = \\sqrt{\\pi}$. 3) In **Wall Breaker**, compare the true pole at $s = 1$ with the cancelled fake pole at $t = \\frac{2\\pi}{\\ln 2}$.',
  theory: {
    heading: 'Gamma\'s Mellin Bridge & Alternating Continuation',
    paragraphs: [
      'For $\\operatorname{Re}(s) > 1$, the **Dirichlet series** $\\zeta(s) = \\sum n^{-s}$ converges absolutely, but at $s = 1$ it diverges. The **Gamma function** $\\Gamma(s) = \\int_0^\\infty u^{s-1}e^{-u}\\,du$ extends factorials via $\\Gamma(x+1) = x!$ (giving $(\\frac{1}{2})! = \\frac{\\sqrt{\\pi}}{2} \\approx 0.8862$ and $(-\\frac{1}{2})! = \\sqrt{\\pi} \\approx 1.7725$) and links $n^{-s}$ to $e^{-nu}$ through the **Mellin integral**.',
      'Multiplying by $(1 - 2^{1-s})$ flips every even term negative, creating the **Dirichlet eta function** $\\eta(s) = \\sum_{n=1}^{\\infty} (-1)^{n-1} n^{-s}$, which converges conditionally for all $\\operatorname{Re}(s) > 0$.',
      'Dividing back gives $\\zeta(s) = \\frac{\\eta(s)}{1 - 2^{1-s}}$. At $s = 1$, $\\eta(1) = \\ln 2 \\neq 0$ over $0$ produces the true simple pole. At $s = 1 + \\frac{2\\pi i k}{\\ln 2}$ ($k \\neq 0$), the denominator also vanishes—but $\\eta(s)$ vanishes there too, yielding **cancelled fake poles**.',
    ],
    equations: [
      'n^{-s}\\Gamma(s) = \\int_{0}^{\\infty} u^{s-1} e^{-nu}\\,du',
      '\\Gamma(s+1) = s\\Gamma(s)',
      '\\zeta(s) = \\frac{1}{1 - 2^{1-s}} \\sum_{n=1}^{\\infty} \\frac{(-1)^{n-1}}{n^s}',
    ],
  },
  checkpoint: {
    prompt:
      'In $\\zeta(s) = \\frac{\\eta(s)}{1 - 2^{1-s}}$, why is $s = 1$ a true pole while $s = 1 + \\frac{2\\pi i}{\\ln 2}$ is finite?',
    options: [
      {
        id: 'a',
        label: 'At $s = 1$, $\\eta(1) = \\ln 2 \\neq 0$, whereas at $s = 1 + \\frac{2\\pi i}{\\ln 2}$, $\\eta(s) = 0$ cancels the zero of $1 - 2^{1-s}$.',
        isCorrect: true,
        feedback:
          'Exact! Both points make $1 - 2^{1-s} = 0$, but only $s = 1$ has a nonzero numerator $\\eta(1) = \\ln 2$; the fake poles at $t = \\frac{2\\pi k}{\\ln 2}$ are removable $0/0$ cancellations.',
      },
      {
        id: 'b',
        label: 'Because $1 - 2^{1-s}$ is only zero at $s = 1$ and nonzero everywhere else.',
        isCorrect: false,
        feedback:
          'Since $2^{-it} = e^{-it\\ln 2}$ is periodic with period $\\frac{2\\pi}{\\ln 2}$, $1 - 2^{1-s}$ vanishes at infinitely many points along $\\operatorname{Re}(s) = 1$.',
      },
      {
        id: 'c',
        label: 'Because $\\eta(s)$ diverges to $\\infty$ at $s = 1$.',
        isCorrect: false,
        feedback:
          'No—$\\eta(1) = \\ln 2 \\approx 0.6931$ is completely finite! It is dividing by $1 - 2^0 = 0$ that creates the pole of $\\zeta(s)$.',
      },
    ],
  },
  unbox: {
    chamberCode: 'II-G',
    title: 'The Branch-Cut Dodger (Hankel Keyhole)',
    summary:
      'Deforming the Mellin integral onto a keyhole contour $\\mathcal{H}$ wrapping around the branch cut $[0, +\\infty)$ continues $\\Gamma(s)\\zeta(s)$ meromorphically to all of $\\mathbb{C}$.',
    tex: '(e^{2\\pi i s} - 1)\\Gamma(s)\\zeta(s) = \\oint_{\\mathcal{H}} \\frac{(-z)^{s-1}}{e^z - 1}\\,dz',
  },
  frontierBridge:
    'In Act IX, $\\Gamma(s)$\'s Mellin integral $\\int_0^\\infty u^{s-1} e^{-u}\\,du$ reappears in Tate\'s Thesis as the local Euler factor at the archimedean place $p = \\infty$.',
};
