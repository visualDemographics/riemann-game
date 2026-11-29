import { type QuizVisualKind } from '../content/schema.ts';
import { c, cpowRealBase } from '../math/complex.ts';
import { VON_MANGOLDT } from '../math/explicitFormula.ts';
import { dirichletPartialChain, etaPartialChain } from '../math/zeta.ts';

function PhaseClocksSvg() {
  const t = 6.0;
  const z2 = cpowRealBase(2, c(0, -t));
  const z3 = cpowRealBase(3, c(0, -t));
  const cx = 130;
  const cy = 92;
  const r = 62;
  const p2 = { x: cx + r * z2.re, y: cy - r * z2.im };
  const p3 = { x: cx + r * z3.re, y: cy - r * z3.im };

  return (
    <svg viewBox="0 0 260 184" className="w-full h-auto border border-[#D8D2C5] bg-[#FCFBF7] rounded-[2px]">
      <line x1="20" y1={cy} x2="240" y2={cy} stroke="#D8D2C5" strokeWidth="1" />
      <line x1={cx} y1="14" x2={cx} y2="170" stroke="#D8D2C5" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#B07D2B" strokeWidth="1.25" strokeDasharray="4 3" />

      {/* 2^(-it) */}
      <line x1={cx} y1={cy} x2={p2.x} y2={p2.y} stroke="#1D4E89" strokeWidth="2.5" />
      <circle cx={p2.x} cy={p2.y} r="4.5" fill="#1D4E89" />
      <text x={p2.x + 7} y={p2.y + 4} fontSize="12" fontFamily="ui-monospace, monospace" fill="#1D4E89">
        2⁻ⁱᵗ
      </text>

      {/* 3^(-it) */}
      <line x1={cx} y1={cy} x2={p3.x} y2={p3.y} stroke="#C0392B" strokeWidth="2.5" />
      <circle cx={p3.x} cy={p3.y} r="4.5" fill="#C0392B" />
      <text x={p3.x - 32} y={p3.y - 8} fontSize="12" fontFamily="ui-monospace, monospace" fill="#C0392B">
        3⁻ⁱᵗ
      </text>

      <text x="12" y="22" fontSize="12" fontFamily="ui-monospace, monospace" fill="#5E5A52">
        t = 6.0 · |z| = 1
      </text>
    </svg>
  );
}

function ConvergenceTwinSvg() {
  const sOne = c(1, 0);
  const harm = dirichletPartialChain(sOne, 20);
  const alt = etaPartialChain(sOne, 20);
  const w = 260;
  const h = 184;
  const padX = 28;
  const padY = 20;
  const maxY = 3.8;

  const toX = (n: number) => padX + (n / 20) * (w - padX * 1.5);
  const toY = (y: number) => h - padY - (y / maxY) * (h - padY * 2);

  const harmPts = harm.slice(1).map((p, i) => `${toX(i + 1).toFixed(1)},${toY(p.re).toFixed(1)}`).join(' ');
  const altPts = alt.slice(1).map((p, i) => `${toX(i + 1).toFixed(1)},${toY(p.re).toFixed(1)}`).join(' ');
  const ln2Y = toY(Math.LN2);

  return (
    <svg viewBox="0 0 260 184" className="w-full h-auto border border-[#D8D2C5] bg-[#FCFBF7] rounded-[2px]">
      <line x1={padX} y1={h - padY} x2={w - 12} y2={h - padY} stroke="#5E5A52" strokeWidth="1" />
      <line x1={padX} y1="14" x2={padX} y2={h - padY} stroke="#5E5A52" strokeWidth="1" />
      <line x1={padX} y1={ln2Y} x2={w - 12} y2={ln2Y} stroke="#B07D2B" strokeWidth="1.25" strokeDasharray="4 3" />

      <polyline fill="none" stroke="#C0392B" strokeWidth="2" points={harmPts} />
      <polyline fill="none" stroke="#1D4E89" strokeWidth="2" points={altPts} />

      <text x="155" y="34" fontSize="12" fontFamily="ui-monospace, monospace" fill="#C0392B">
        Σ 1/n
      </text>
      <text x="155" y={ln2Y - 7} fontSize="12" fontFamily="ui-monospace, monospace" fill="#1D4E89">
        η(1) = ln 2
      </text>
    </svg>
  );
}

function FourierSpectrumSvg() {
  const freqs = [1, 3, 5, 7];
  const baseH = 112;
  const baselineY = 152;

  return (
    <svg viewBox="0 0 260 184" className="w-full h-auto border border-[#D8D2C5] bg-[#FCFBF7] rounded-[2px]">
      <line x1="24" y1={baselineY} x2="240" y2={baselineY} stroke="#5E5A52" strokeWidth="1" />
      {freqs.map((xi, idx) => {
        const amp = 1 / xi;
        const barH = Math.round(amp * baseH);
        const x = 44 + idx * 50;
        const y = baselineY - barH;
        const isHigh = xi >= 5;
        return (
          <g key={xi}>
            <rect
              x={x}
              y={y}
              width="26"
              height={barH}
              fill={isHigh ? '#B07D2B' : '#1D4E89'}
              opacity={isHigh ? 0.8 : 0.9}
            />
            <text
              x={x + 13}
              y={baselineY + 16}
              textAnchor="middle"
              fontSize="12"
              fontFamily="ui-monospace, monospace"
              fill="#1A1917"
            >
              ξ={xi}
            </text>
          </g>
        );
      })}
      <text x="16" y="22" fontSize="12" fontFamily="ui-monospace, monospace" fill="#5E5A52">
        |f̂(ξ)| ∝ 1/(2k−1)
      </text>
    </svg>
  );
}

function LambdaSpikesSvg() {
  const baselineY = 150;
  const maxW = Math.log(11);
  const weightMap = new Map<number, { weight: number; isPower: boolean }>();
  for (const entry of VON_MANGOLDT) {
    if (entry.n > 12) break;
    weightMap.set(entry.n, { weight: entry.weight, isPower: entry.k > 1 });
  }

  return (
    <svg viewBox="0 0 260 184" className="w-full h-auto border border-[#D8D2C5] bg-[#FCFBF7] rounded-[2px]">
      <line x1="18" y1={baselineY} x2="246" y2={baselineY} stroke="#5E5A52" strokeWidth="1" />
      {Array.from({ length: 11 }, (_, idx) => {
        const n = idx + 2;
        const x = 28 + idx * 20;
        const item = weightMap.get(n);
        const barH = item ? Math.round((item.weight / maxW) * 105) : 0;
        const color = item ? (item.isPower ? '#B07D2B' : '#1D4E89') : '#C0392B';
        return (
          <g key={n}>
            {barH > 0 ? (
              <line x1={x} y1={baselineY} x2={x} y2={baselineY - barH} stroke={color} strokeWidth="4" />
            ) : (
              <circle cx={x} cy={baselineY} r="3" fill="#C0392B" />
            )}
            <text
              x={x}
              y={baselineY + 16}
              textAnchor="middle"
              fontSize="12"
              fontFamily="ui-monospace, monospace"
              fill="#1A1917"
            >
              {n}
            </text>
          </g>
        );
      })}
      <text x="16" y="22" fontSize="12" fontFamily="ui-monospace, monospace" fill="#5E5A52">
        Λ(n): primes (blue) · pᵏ (brass)
      </text>
    </svg>
  );
}

export function PrologueQuizVisual({ kind }: { readonly kind: QuizVisualKind }) {
  switch (kind) {
    case 'phase-clocks':
      return <PhaseClocksSvg />;
    case 'convergence-twin':
      return <ConvergenceTwinSvg />;
    case 'fourier-spectrum':
      return <FourierSpectrumSvg />;
    case 'lambda-spikes':
      return <LambdaSpikesSvg />;
  }
}
