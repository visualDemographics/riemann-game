import type { EngineId, LevelCatalogEntry } from './types.ts';

interface WorldDef {
  readonly world: number;
  readonly title: string;
  readonly levels: readonly [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ];
}

const WORLDS: readonly WorldDef[] = [
  {
    world: 1,
    title: 'Arrows & Spin — Complex Numbers From Zero',
    levels: [
      '1d_line_flip|The 1D Line & 180° Flip|Multiplying by -1 swings 180° around 0',
      'half_a_flip|Half a Flip (i)|Discovering i² = -1 as a 90° quarter-turn',
      '2d_coordinates|2D Coordinates|Walking East (x) and North (iy) to z = x + iy',
      'radar_form|Radar Form|Reading complex points by distance r and heading θ',
      'head_to_tail|Head-to-Tail|Adding complex vectors as an articulated robotic arm',
      'scale_and_spin|Scale & Spin|Multiplying lengths and adding angles simultaneously',
      'the_orbit|The Orbit (e^{iθ})|A glowing comet tracing the unit circle',
      'growing_spirals|Growing Spirals|Splitting e^{σ+it} into radial growth × rotation',
      'complex_exponents|Complex Exponents|Why 2^s = e^{s ln 2} spins at frequency ln 2',
      'zeta_atom|The Zeta Atom (n^{-s})|Shrinking with σ and spinning backwards at speed ln n',
    ],
  },
  {
    world: 2,
    title: 'Taming Infinity & Meeting Base ζ(s)',
    levels: [
      'zenos_tiles|Zeno’s Tiles|Dropping 1/2 + 1/4 + 1/8 + ... into a unit box',
      'geometric_box|The Geometric Box|Sliding r in (0,1) to lock sum inside 1/(1-r)',
      'explosion_wall|The Explosion Wall|Pushing r → 1 shatters the finite box',
      'harmonic_cliff|The Harmonic Cliff|Grouping 1 + 1/2 + (1/3 + 1/4) + ... into 1/2-tall blocks',
      'p_series_switch|The p-Series Switch|Sliding p from 1 to 2 snaps Σ n^{-p} down to π²/6',
      'alternating_rescue|Alternating Rescue|Flipping even blocks negative turns harmonic sum into ln 2',
      'complex_coiling|Complex Coiling|Connecting n^{-s} head-to-tail into a tightening spiral',
      'meet_base_zeta|Meet Base ζ(s)|Exploring ζ(s) = Σ n^{-s} inside Re(s) > 1',
      're_1_wall|The Re(s) = 1 Wall|Dragging σ → 1⁺ uncoils the spiral against the red wall',
      'eta_sneak_through|The η(s) Sneak-Through|Alternating signs melt the wall across 0 < σ < 1',
    ],
  },
  {
    world: 3,
    title: 'Complex Landscapes & Why Continuation Is Unique',
    levels: [
      'grids_into_fabrics|Grids Into Fabrics|Passing a square grid through w = f(z)',
      '360_slopes|360° Slopes & Steady Flow|Incompressible, irrotational 2D water flow is exact Cauchy–Riemann',
      'the_amplitwist|The Amplitwist|Microscopic squares only rotate and scale',
      '90_protractor|The 90° Protractor|Live conformal angle measurement on w = z²',
      'where_angles_break|Where Angles Break|Branch point z = 0 doubles 90° to 180°',
      'no_mountain_peaks|No Mountain Peaks|Equilibrium membrane averaging obeys ∇²u = 0 (no interior peaks)',
      'bowls_vs_saddles|Bowls vs. Saddles|Maximum Modulus Principle on |z²| and |z²+1|',
      'volcanic_poles|Volcanic Poles & Lighthouse Winding|Walking around 1/(z-1) spins the beacon -360° (Argument Principle preview)',
      'crystal_lock|The Crystal Lock|Identity Theorem rejects conflicting extensions',
      'true_continuation|True Continuation|Extending ζ(s) past σ = 1 locks one crystal',
    ],
  },
  {
    world: 4,
    title: 'Combinatorics, The Normal Bell & Building Γ(s)',
    levels: [
      'counting_paths|Galton Board & Factorials|Balls through pegs build Pascal’s triangle C(n,k) and n!',
      'pascal_to_normal|From Pascal to the Normal Bell|Increasing peg rows smooths binomial bars into e^{-x²}',
      'polar_sqrt_pi|The 2D Polar Trick (√π)|Revolving e^{-x²} proves ∫ e^{-x²} dx = √π',
      'waiting_times_gamma|Waiting Times & Decay|Stacking exponential waits births Γ(s) = ∫ t^{s-1} e^{-t} dt',
      'integration_by_parts|Integration by Parts|Area-swap proving Γ(s+1) = s Γ(s) and Γ(n+1) = n!',
      'valley_sqrt_pi|The Valley & √π|Substituting t = x² gives Γ(1/2) = √π and (1/2)! ≈ 0.886',
      'walking_backwards|Walking Backwards|Stepping left of 0 erupts poles at 0, -1, -2...',
      'beta_bridge|The Beta Bridge B(a,b)|Continuous cousin of C(n,k)^{-1} linking Γ(a)Γ(b)/Γ(a+b)',
      'eulers_reflection|Euler’s Reflection|Evaluating B(s, 1-s) proves Γ(s)Γ(1-s) = π / sin(πs)',
      'legendre_duplication|Legendre Duplication|Folding u(1-u) at 1/2 proves Γ(s/2)Γ((s+1)/2) = 2^{1-s}√π Γ(s)',
    ],
  },
  {
    world: 5,
    title: 'Waves, Mirrors & The Jacobi Theta Bridge',
    levels: [
      'waves_adding_up|Waves Adding Up|Stacking cosines to sculpt square steps',
      'frequency_prism|The Frequency Prism|Splitting waves into 3D/2D Fourier spectra',
      'mirror_bell|The Mirror Bell (ODE)|Calculus slope law proves e^{-πx²} is its own Fourier transform',
      'squeeze_vs_stretch|Squeeze vs. Stretch|Compressing time stretches frequency by 1/√t',
      'wrapping_circle|Heat Spark on a Metal Ring|Unrolling a circular heat spark into wrapped Gaussians (zero Dirac deltas)',
      'poisson_summation|Dual Heat Views & Poisson|Short-time wrapped Gaussians = long-time cosine modes proves Σ f(n) = Σ f̂(k)',
      'jacobis_theta|Jacobi’s θ(t)|Summing the Gaussian over all integers',
      'time_mirror_law|The Time-Mirror Law|Ring temperature equality locks θ(1/t) = √t θ(t)',
      'pulling_out_ns|Pulling Out n^{-s}|Isolating π^{-s/2} Γ(s/2) n^{-s}',
      'master_integral|The Master Integral|π^{-s/2} Γ(s/2) ζ(s) = ∫ ψ_θ(u) u^{s/2-1} du',
    ],
  },
  {
    world: 6,
    title: 'Deriving the Final sin & Γ Equation',
    levels: [
      'splitting_time_at_1|Splitting Time at 1|Quarantining u → 0 divergence',
      'flipping_0_1|Flipping (0,1) → (1,∞)|Substitution u = 1/v folds the integral',
      'applying_the_mirror|Applying the Mirror|Inserting θ(1/v) = √v θ(v)',
      'extracting_poles|Extracting the Poles|Integrating remainder yields 1/(s(s-1))',
      'completed_function|The Completed Function|e^{-πv} crushes v^{σ/2} so Λ(s) converges on all of ℂ',
      'spot_the_mirror|Spot the Mirror!|Swapping s ↔ 1-s proves ξ(s) = ξ(1-s)',
      'isolating_zeta|Isolating ζ(s)|Moving π^{-s/2} Γ(s/2) across',
      'multiplying_gamma|Multiplying by Γ(1-s/2)|Setting up Reflection and Duplication',
      'turning_gamma_sin|Turning Γ Into sin|Collapsing numerator & denominator',
      'the_final_form|THE FINAL FORM|ζ(s) = 2^s π^{s-1} sin(πs/2) Γ(1-s) ζ(1-s)',
    ],
  },
  {
    world: 7,
    title: 'Trivial Zeros, Conformal Maps & The Critical Strip',
    levels: [
      'zeta_minus_one|Why ζ(-1) = -1/12|Evaluating the functional equation at s = -1',
      'trivial_zeros|The Trivial Zeros|sin(πs/2) hits 0 at s = -2, -4, -6...',
      's_0_cancellation|The s = 0 Cancellation|sin(0) meets ζ(1-s) pole, leaving -1/2',
      'positive_even_survival|Positive Even Survival|Γ(1-s) poles cancel sin(πn) at s = 2n',
      'conformal_zeta|Conformal ζ(s)|Warping a mesh through w = ζ(s)',
      'critical_line_rosette|Critical Line Rosette|Tracing ζ(1/2 + it) through w = 0',
      'euler_product_sieve|Prime Lattice & Euler Product|2D/3D orthogonal prime axes factor Σ n^{-s} = Π_p (1 - p^{-s})^{-1}',
      'zero_free_right_plane|Zero-Free Right Plane|Non-zero prime factors cannot vanish for Re(s) > 1',
      'shutters_slam_shut|Shutters Slam Shut|Symmetry traps zeros inside 0 < σ < 1',
      'the_hypothesis|The Hypothesis & Coin-Flip Walk|Why Re(s)=1/2: Möbius walk M(x) = O(x^{1/2+ε}) echoes fair-coin √N diffusion',
    ],
  },
  {
    world: 8,
    title: 'The Prime Frequency — Zeros Build the Primes',
    levels: [
      'prime_staircase|The Prime Staircase|Comparing exact π(x) against smooth Li(x)',
      'chebyshevs_psi|Piano Octaves & Chebyshev ψ(x)|Log-frequency ruler turns prime powers p^k into periodic drum beats of weight ln p',
      'logs_products_sums|Logs Turn Products to Sums|Expanding ln ζ(s) via geometric series',
      'logarithmic_derivative|Logarithmic Derivative|-ζ\'(s)/ζ(s) = Σ Λ(n) n^{-s}',
      'zeros_become_poles|Lighthouse Winding & Poles|Beacon spin counts Z - P around each zero ρ (Argument Principle)',
      'hadamard_product|Hadamard Product|Factoring entire ξ(s) over its zeros',
      'contour_sweeper|The Contour Sweeper|Dragging Perron’s Bromwich line leftward',
      'trivial_zero_tail|The Trivial-Zero Tail|Summing -Σ x^{-2n}/(-2n) into -1/2 ln(1-x^{-2})',
      'prime_synthesizer|Prime Synthesizer|Scrubbing N = 0 → 200 zeros builds prime jumps',
      'sabotage_lab|The Sabotage Lab|Dragging Re(ρ_1) off 0.5 blows up the x^{σ_0} wave',
    ],
  },
  {
    world: 9,
    title: 'Spectral Music, Quantum Chaos & PNT',
    levels: [
      'trig_shield|The Trig Shield|3 + 4cos θ + cos 2θ = 2(1+cos θ)² ≥ 0',
      'proving_zeta_nonzero|Proving ζ(1+it) ≠ 0|Contradiction 0 ≥ 1 locks the Prime Number Theorem',
      'counting_zeros_nt|Counting Zeros N(T)|Argument Principle around the critical strip box',
      'matrix_eigenvalues|Matrix Eigenvalues|Free 2×2 complex eigenvalues wandering across ℂ',
      'hermitian_trap|Coupled Springs & Hermitian Trap|Energy-conserving H = H† locks normal modes onto ℝ with avoided crossings',
      'infinite_dimensions|Infinite Dimensions (L²)|Inner products ⟨f,g⟩ = ∫ f ḡ and self-adjointness',
      'hilbert_polya_dream|Hilbert–Pólya Dream|Why self-adjoint eigenvalues force Re(ρ_n) = 1/2',
      'clump_detector|The Clump Detector|Poisson raindrops vs. polite zeta repulsion',
      'quantum_chaos_gue|Quantum Chaos (GOE → GUE)|Magnetic phase breaks time-reversal (u → u²), matching Montgomery GUE',
      'hyperbolic_drums|Hyperbolic Drums|Poincaré disk billiards & Selberg trace formula',
    ],
  },
  {
    world: 10,
    title: 'The Modern Horizon',
    levels: [
      'dirichlet_l_functions|Dirichlet L-Functions|Mod-4 prime race with Chebyshev bias',
      'clock_arithmetic_fq|Clock Arithmetic (𝔽_q)|Stepping into finite fields modulo prime q',
      'polynomial_primes|Polynomial Primes|Irreducible polynomials in 𝔽_q[t]',
      'counting_curve_points|Pixel Clocks & Curve Points|Lit pixels on q×q grid obey ±2√q bound (echoing coin-flip √N)',
      'local_zeta_zt|Local Zeta Z(C, T)|Packaging point counts into P(T)/((1-T)(1-qT))',
      'frobenius_radar|Frobenius Radar|Proved RH over finite fields: |α_i| = √q',
      'p_adic_universes|Family Trees & p-adic Universes|Ancestry distance turns divisibility by p into nested ultrametric balls',
      'adelic_telescope|The Adelic Telescope|Balancing Π |x|_p = 1 across primes & ∞',
      'geometry_of_z|Geometry of ℤ|Spec(ℤ) and the missing 𝔽_1 base field',
      'complete_atlas|The Complete Atlas|Interactive 3D constellation linking all 100 levels',
    ],
  },
];

function engineForLevel(world: number, levelNum: number): EngineId {
  if (world === 1) return 'E1';
  if (world === 2) return levelNum === 17 || levelNum === 18 || levelNum === 19 ? 'E1' : 'E2';
  if (world === 3) return 'E3';
  if (world === 4) return 'E4';
  if (world === 5) return 'E5';
  if (world === 6) return levelNum === 59 || levelNum === 60 || levelNum <= 58 ? 'E6' : 'E4';
  if (world === 7) return levelNum >= 65 && levelNum <= 66 ? 'E3' : levelNum >= 69 ? 'E3' : 'E2';
  if (world === 8) return 'E7';
  return 'E8';
}

const PLAYABLE_LEVELS = new Set(Array.from({ length: 31 }, (_, i) => i));

const LEVEL_00_OVERTURE: LevelCatalogEntry = {
  number: 0,
  world: 0,
  worldTitle: 'Overture — Conformal Map & Analytic Continuation',
  slug: 'zeta_overture',
  title: 'Conformal ζ(s) & Analytic Continuation',
  subtitle: 'From base Σ n^{-s} across Re(s) = 1 to the sin & Γ functional equation',
  engine: 'E1',
  playable: true,
};

export const LEVEL_CATALOG: readonly LevelCatalogEntry[] = [
  LEVEL_00_OVERTURE,
  ...WORLDS.flatMap((w) =>
    w.levels.map((packed, idx) => {
      const number = (w.world - 1) * 10 + (idx + 1);
      const [slug, title, subtitle] = packed.split('|');
      return {
        number,
        world: w.world,
        worldTitle: w.title,
        slug,
        title,
        subtitle,
        engine: engineForLevel(w.world, number),
        playable: PLAYABLE_LEVELS.has(number),
      };
    }),
  ),
];

export function getCatalogEntry(levelNum: number): LevelCatalogEntry | undefined {
  return LEVEL_CATALOG.find((l) => l.number === levelNum);
}
