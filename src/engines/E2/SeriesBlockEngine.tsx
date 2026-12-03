import { useMemo } from 'react';
import { c } from '../../math/complex.ts';
import { eta, zeta } from '../../math/zeta.ts';
import { ObservatoryStage } from '../ObservatoryStage.tsx';
import type { EngineStageProps } from '../types.ts';

const HUD_TEXT: Record<number, { header: string; badge: string; footer: string }> = {
  11: {
    header: "LEVEL 11 // ZENO'S TILES (Σ 2^{-k})",
    badge: 'WORLD 2 · ENGINE E2 · CONVERGENCE',
    footer: 'Interactive Mode: Scrub tile count N from 1 to 12.',
  },
  12: {
    header: 'LEVEL 12 // THE GEOMETRIC BOX',
    badge: 'WORLD 2 · ENGINE E2 · GEOMETRIC SERIES',
    footer: 'Interactive Mode: Slide ratio r in [0.10, 0.85].',
  },
  13: {
    header: 'LEVEL 13 // THE EXPLOSION WALL (r → 1)',
    badge: 'WORLD 2 · ENGINE E2 · DIVERGENCE',
    footer: 'Interactive Mode: Push r toward 0.98 to watch 1/(1-r) blow up.',
  },
  14: {
    header: 'LEVEL 14 // THE HARMONIC CLIFF',
    badge: 'WORLD 2 · ENGINE E2 · ORESME PROOF',
    footer: 'Interactive Mode: Add Oresme dyadic groups k = 1..8.',
  },
  15: {
    header: 'LEVEL 15 // THE p-SERIES SWITCH',
    badge: 'WORLD 2 · ENGINE E2 · BASEL PROBLEM',
    footer: 'Interactive Mode: Slide exponent p across [0.80, 3.00].',
  },
  16: {
    header: 'LEVEL 16 // ALTERNATING RESCUE',
    badge: 'WORLD 2 · ENGINE E2 · DIRICHLET ETA',
    footer: 'Interactive Mode: Scrub N to watch the zig-zag bracket ln 2.',
  },
  20: {
    header: 'LEVEL 20 // THE η(s) SNEAK-THROUGH',
    badge: 'WORLD 2 · ENGINE E2 · CRITICAL STRIP',
    footer: 'Interactive Mode: Scrub σ in (0.20, 1.50) and t inside the Critical Strip.',
  },
};

export function SeriesBlockEngine({
  levelNumber,
  spec,
  stepIndex,
  params,
  inspectorOpen,
}: EngineStageProps) {
  const hud = HUD_TEXT[levelNumber] ?? HUD_TEXT[11];

  const l11Sum = useMemo(() => {
    const count = Math.max(1, Math.min(12, Math.round(params.n)));
    return 1 - Math.pow(2, -count);
  }, [params.n]);

  const l12Math = useMemo(() => {
    const r = Math.max(0.1, Math.min(0.85, params.r));
    const limit = 1 / (1 - r);
    const bars: Array<{ x: number; w: number; k: number }> = [];
    const scale = 1120 / Math.max(2, limit);
    let cursor = 200;
    for (let k = 0; k < 8; k++) {
      const w = Math.pow(r, k) * scale;
      bars.push({ x: cursor, w, k });
      cursor += w;
    }
    return { r, limit, capX: 200 + limit * scale, bars };
  }, [params.r]);

  const l13Curve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const r = 0.5 + (i / 60) * 0.48;
      const val = 1 / (1 - r);
      const sx = 240 + ((r - 0.5) / 0.5) * 1240;
      const sy = 620 - Math.min(410, val * 8.2);
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    const clampedR = Math.max(0.5, Math.min(0.98, params.r));
    const curVal = 1 / (1 - clampedR);
    const dotX = 240 + ((clampedR - 0.5) / 0.5) * 1240;
    const dotY = 620 - Math.min(410, curVal * 8.2);
    return { pathD: pts.join(' '), curVal, dotX, dotY };
  }, [params.r]);

  const l15Math = useMemo(() => {
    const p = params.p;
    let sum = 0;
    const bars: Array<{ n: number; h: number }> = [];
    for (let n = 1; n <= 12; n++) {
      const v = Math.pow(n, -p);
      sum += v;
      bars.push({ n, h: v * 460 });
    }
    return { p, sum, converges: p > 1.0 };
  }, [params.p]);

  const l16Path = useMemo(() => {
    const count = Math.max(2, Math.min(30, Math.round(params.n)));
    const pts: string[] = [];
    let s = 0;
    for (let n = 1; n <= count; n++) {
      s += (n % 2 === 1 ? 1 : -1) / n;
      const sx = 220 + ((n - 1) / Math.max(1, count - 1)) * 1460;
      const sy = 760 - s * 420;
      pts.push(`${n === 1 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return { pathD: pts.join(' '), s, count };
  }, [params.n]);

  const l20Math = useMemo(() => {
    const s = c(params.sigma, params.t);
    const etaVal = eta(s);
    const zetaVal = zeta(s);
    const maxN = 4000;
    const chain: Array<{ re: number; im: number }> = [{ re: 0, im: 0 }];
    let re = 0;
    let im = 0;
    let nextOddSample = 141;
    for (let n = 1; n <= maxN; n++) {
      const sign = n % 2 === 1 ? 1 : -1;
      const mag = sign * Math.pow(n, -params.sigma);
      const ang = -params.t * Math.log(n);
      re += mag * Math.cos(ang);
      im += mag * Math.sin(ang);
      if (n <= 140 || n === nextOddSample || n === nextOddSample + 1 || n >= maxN - 1) {
        chain.push({ re, im });
        if (n === nextOddSample + 1) {
          let candidate = Math.max(n + 2, Math.round(n * 1.045));
          if (candidate % 2 === 0) candidate += 1;
          nextOddSample = candidate;
        }
      }
    }

    // Auto-frame inside center eta-w-panel (x: 630..1240, y: 170..910)
    let minRe = 0;
    let maxRe = 1;
    let minIm = 0;
    let maxIm = 0;
    for (const p of chain) {
      if (p.re < minRe) minRe = p.re;
      if (p.re > maxRe) maxRe = p.re;
      if (p.im < minIm) minIm = p.im;
      if (p.im > maxIm) maxIm = p.im;
    }
    const spanRe = Math.max(1.2, maxRe - minRe);
    const spanIm = Math.max(0.9, maxIm - minIm);
    const scale = Math.min(430 / spanRe, 450 / spanIm, 230);
    const midRe = (minRe + maxRe) / 2;
    const midIm = (minIm + maxIm) / 2;
    const cx = 935 - midRe * scale;
    const cy = 530 + midIm * scale;

    const screenPts = chain.map((p) => ({
      x: cx + p.re * scale,
      y: cy - p.im * scale,
    }));
    const pathD = screenPts
      .slice(4)
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const links = screenPts.slice(0, 4).map((from, idx) => {
      const to = screenPts[idx + 1];
      return { n: idx + 1, x1: from.x, y1: from.y, x2: to.x, y2: to.y };
    });

    // Optical Magnifier Loupe centered on exact eta(s) inside right panel (cx=1570, cy=510)
    const tail = chain.slice(4);
    let maxTailDist = 0.1;
    for (const p of tail) {
      const d = Math.hypot(p.re - etaVal.re, p.im - etaVal.im);
      if (d > maxTailDist) maxTailDist = d;
    }
    const zoomScale = 185 / maxTailDist;
    const zoomFactor = Math.max(1.2, zoomScale / scale);
    const zcx = 1570;
    const zcy = 510;
    const zoomPts = tail.map((p) => ({
      x: zcx + (p.re - etaVal.re) * zoomScale,
      y: zcy - (p.im - etaVal.im) * zoomScale,
    }));
    const zoomPathD = zoomPts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const isNearZero = Math.hypot(etaVal.re, etaVal.im) < 0.02;

    return {
      etaVal,
      zetaVal,
      originX: cx,
      originY: cy,
      limitX: cx + etaVal.re * scale,
      limitY: cy - etaVal.im * scale,
      pathD,
      links,
      zoomPathD,
      zoomPts: zoomPts.slice(0, 24),
      zoomFactor,
      isNearZero,
    };
  }, [params.sigma, params.t]);

  const topology = (
    <>
      {levelNumber === 11 && (
        <>
          <g data-id="unit-box">
            <rect x="460" y="260" width="1000" height="560" fill="#EFECE3" stroke="#1A1917" strokeWidth="3" />
          </g>
          <g data-id="tile-half">
            <rect x="460" y="260" width="500" height="560" fill="#1D4E89" fillOpacity="0.22" stroke="#1D4E89" strokeWidth="3" />
          </g>
          <g data-id="tile-quarter">
            <rect x="960" y="260" width="500" height="280" fill="#B07D2B" fillOpacity="0.25" stroke="#B07D2B" strokeWidth="3" />
          </g>
          <g data-id="tile-tail">
            {Array.from({ length: Math.max(0, Math.round(params.n) - 2) }, (_, idx) => {
              const step = idx + 3;
              const isHoriz = step % 2 === 1;
              const level = Math.floor((step - 1) / 2);
              const w = 500 / Math.pow(2, level);
              const h = 280 / Math.pow(2, isHoriz ? level - 1 : level);
              const x = 1460 - (isHoriz ? w * 2 : w);
              const y = 820 - (isHoriz ? h : h * 2);
              return <rect key={step} x={x} y={y} width={w} height={h} fill="#2D6A4F" fillOpacity="0.24" stroke="#2D6A4F" strokeWidth="2" />;
            })}
          </g>
        </>
      )}

      {levelNumber === 12 && (
        <>
          <g data-id="geo-track">
            <rect x="200" y="260" width="1520" height="420" rx="4" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
          </g>
          <g data-id="geo-blocks">
            {l12Math.bars.map((b) => (
              <rect key={b.k} x={b.x} y="340" width={Math.max(2, b.w - 2)} height="220" fill="#1D4E89" fillOpacity={0.85 - b.k * 0.08} stroke="#FCFBF7" strokeWidth="1.5" />
            ))}
          </g>
          <g data-id="geo-limit-cap">
            <line x1={l12Math.capX} y1="240" x2={l12Math.capX} y2="700" stroke="#2D6A4F" strokeWidth="6" />
          </g>
        </>
      )}

      {levelNumber === 13 && (
        <>
          <g data-id="wall-r-1">
            <line x1="240" y1="620" x2="1480" y2="620" stroke="#8C857B" strokeWidth="2" />
            <line x1="1480" y1="180" x2="1480" y2="850" stroke="#C0392B" strokeWidth="7" strokeDasharray="10 6" />
          </g>
          <g data-id="overflow-bars">
            <rect x="240" y="720" width="1200" height="84" rx="3" fill="#EFECE3" stroke="#D8D2C5" strokeWidth="2" />
            <rect x="240" y="720" width={Math.min(1200, l13Curve.curVal * 24)} height="84" rx="3" fill="#C0392B" fillOpacity="0.28" stroke="#C0392B" strokeWidth="2.5" />
          </g>
        </>
      )}

      {levelNumber === 14 && (() => {
        const groups = Math.max(1, Math.min(4, Math.round(params.n)));
        const maxTerms = Math.min(16, Math.pow(2, groups));
        const barW = 1480 / maxTerms;
        return (
          <>
            <g data-id="harmonic-bars">
              {Array.from({ length: maxTerms }, (_, idx) => {
                const n = idx + 1;
                const h = (1 / n) * 440;
                return (
                  <rect
                    key={n}
                    x={200 + idx * barW}
                    y={760 - h}
                    width={Math.max(12, barW - 8)}
                    height={h}
                    fill="#1D4E89"
                    fillOpacity="0.25"
                    stroke="#1D4E89"
                    strokeWidth="2"
                  />
                );
              })}
            </g>
            <g data-id="oresme-groups">
              {Array.from({ length: groups }, (_, gIdx) => {
                const startIdx = Math.pow(2, gIdx);
                const count = Math.pow(2, gIdx);
                if (startIdx >= maxTerms) return null;
                return (
                  <rect
                    key={gIdx}
                    x={200 + startIdx * barW - 4}
                    y="280"
                    width={Math.min(count, maxTerms - startIdx) * barW}
                    height="495"
                    fill="none"
                    stroke="#B07D2B"
                    strokeWidth="3"
                    strokeDasharray="8 4"
                  />
                );
              })}
            </g>
            <g data-id="half-floor">
              <line x1="180" y1="540" x2="1740" y2="540" stroke="#C0392B" strokeWidth="4" strokeDasharray="10 6" />
            </g>
          </>
        );
      })()}

      {levelNumber === 15 && (
        <>
          <g data-id="p-bars">
            <rect x="180" y="220" width="920" height="620" rx="4" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2" />
            {Array.from({ length: 10 }, (_, idx) => {
              const n = idx + 1;
              const h = Math.min(480, Math.pow(n, -params.p) * 440);
              return <rect key={n} x={215 + idx * 86} y={780 - h} width="68" height={h} fill={l15Math.converges ? '#2D6A4F' : '#C0392B'} fillOpacity="0.32" stroke={l15Math.converges ? '#2D6A4F' : '#C0392B'} strokeWidth="2" />;
            })}
          </g>
          <g data-id="p-gauge">
            <rect x="1160" y="240" width="580" height="580" rx="4" fill="#EFECE3" stroke="#D8D2C5" strokeWidth="2.5" />
          </g>
        </>
      )}

      {levelNumber === 16 && (
        <g data-id="ln2-target">
          <line x1="200" y1={760 - Math.LN2 * 420} x2="1720" y2={760 - Math.LN2 * 420} stroke="#2D6A4F" strokeWidth="4" strokeDasharray="10 6" />
        </g>
      )}

      {levelNumber === 20 && (
        <>
          <defs>
            <clipPath id="l20-zoom-clip">
              <circle cx="1570" cy="510" r="205" />
            </clipPath>
          </defs>
          <g data-id="strip-map">
            <rect x="70" y="170" width="490" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="95" y1="540" x2="535" y2="540" stroke="#D8D2C5" strokeWidth="2" />
            <line x1="210" y1="200" x2="210" y2="880" stroke="#D8D2C5" strokeWidth="2" />
            <rect x="210" y="190" width="140" height="700" fill="#2D6A4F" fillOpacity="0.14" stroke="#2D6A4F" strokeWidth="2" />
            <line x1="280" y1="190" x2="280" y2="890" stroke="#B07D2B" strokeWidth="2" strokeDasharray="6 4" />
            <line x1="350" y1="190" x2="350" y2="890" stroke="#C0392B" strokeWidth="3.5" strokeDasharray="8 5" />
            <circle cx={210 + params.sigma * 140} cy={540 - params.t * 11} r="12" fill="#1D4E89" stroke="#FCFBF7" strokeWidth="3" />
          </g>
          <g data-id="pole-s1">
            <circle cx="350" cy="540" r="14" fill="#C0392B" fillOpacity="0.22" stroke="#C0392B" strokeWidth="4" />
          </g>
          <g data-id="eta-w-panel">
            <rect x="630" y="170" width="610" height="740" rx="6" fill="#EFECE3" fillOpacity="0.55" stroke="#D8D2C5" strokeWidth="2.5" />
            <line x1="655" y1={l20Math.originY} x2="1215" y2={l20Math.originY} stroke="#D8D2C5" strokeWidth="2" />
            <line x1={l20Math.originX} y1="200" x2={l20Math.originX} y2="880" stroke="#D8D2C5" strokeWidth="2" />
            <circle cx={l20Math.originX} cy={l20Math.originY} r="5" fill="#5E5A52" />
          </g>
          {l20Math.links.map((lk) => (
            <g key={`l20-lk-${lk.n}`} data-id={`eta-link-${lk.n}`}>
              <line
                x1={lk.x1}
                y1={lk.y1}
                x2={lk.x2}
                y2={lk.y2}
                stroke={lk.n % 2 === 1 ? '#2D6A4F' : '#B07D2B'}
                strokeWidth={lk.n === 1 ? 5 : 4.2}
                markerEnd={lk.n % 2 === 1 ? 'url(#arrow-green)' : 'url(#arrow-brass)'}
              />
              <circle cx={lk.x2} cy={lk.y2} r="4.5" fill="#FCFBF7" stroke={lk.n % 2 === 1 ? '#2D6A4F' : '#B07D2B'} strokeWidth="2.5" />
            </g>
          ))}
          <g data-id="eta-target">
            <circle cx={l20Math.limitX} cy={l20Math.limitY} r="13" fill="#B07D2B" fillOpacity="0.22" stroke="#B07D2B" strokeWidth="3" />
            <circle cx={l20Math.limitX} cy={l20Math.limitY} r="5" fill="#B07D2B" />
          </g>
          <g data-id="eta-zoom-loupe">
            <rect x="1290" y="170" width="560" height="740" rx="6" fill="#FCFBF7" stroke="#2D6A4F" strokeWidth="2.5" />
            <circle cx="1570" cy="510" r="205" fill="#F7F4EC" stroke="#2D6A4F" strokeWidth="3.5" />
            <line x1="1365" y1="510" x2="1775" y2="510" stroke="#D8D2C5" strokeWidth="1.5" strokeDasharray="6 6" />
            <line x1="1570" y1="305" x2="1570" y2="715" stroke="#D8D2C5" strokeWidth="1.5" strokeDasharray="6 6" />
            <circle cx="1570" cy="510" r="11" fill="#B07D2B" fillOpacity="0.24" stroke="#B07D2B" strokeWidth="2.5" />
            <circle cx="1570" cy="510" r="4.5" fill="#B07D2B" />
          </g>
        </>
      )}
    </>
  );

  const flows = (
    <>
      {levelNumber === 13 && (
        <g data-id="blowup-curve">
          <path id="blowup-curve" d={l13Curve.pathD} fill="none" stroke="#B07D2B" strokeWidth="4.5" />
          <circle cx={l13Curve.dotX} cy={l13Curve.dotY} r="10" fill="#C0392B" stroke="#FCFBF7" strokeWidth="3" />
        </g>
      )}
      {levelNumber === 16 && (
        <g data-id="zigzag-path">
          <path id="zigzag-path" d={l16Path.pathD} fill="none" stroke="#1D4E89" strokeWidth="4" />
        </g>
      )}
      {levelNumber === 20 && (
        <>
          <g data-id="eta-bridge">
            <path id="eta-bridge" d="M 560 540 L 630 540" fill="none" stroke="#B07D2B" strokeWidth="4" markerEnd="url(#arrow-brass)" />
          </g>
          <g data-id="eta-spiral">
            <path id="eta-spiral" d={l20Math.pathD} fill="none" stroke="#2D6A4F" strokeWidth="2.6" />
          </g>
          <g data-id="eta-zoom-chain" clipPath="url(#l20-zoom-clip)">
            <path id="eta-zoom-chain" d={l20Math.zoomPathD} fill="none" stroke="#2D6A4F" strokeWidth="2.2" />
            {l20Math.zoomPts.map((pt, idx) => (
              <circle key={idx} cx={pt.x} cy={pt.y} r="3" fill={idx % 2 === 0 ? '#2D6A4F' : '#B07D2B'} />
            ))}
          </g>
        </>
      )}
    </>
  );

  const annotations = (
    <>
      {levelNumber === 11 && (
        <>
          <text data-owner="unit-box" x="460" y="235" fill="#1A1917" fontSize="22" fontWeight="700">1 × 1 UNIT BOX (Sum S_{Math.round(params.n)} = {l11Sum.toFixed(5)})</text>
          <text data-owner="tile-half" x="670" y="545" fill="#1D4E89" fontSize="28" fontWeight="700">1/2</text>
          <text data-owner="tile-quarter" x="1180" y="410" fill="#B07D2B" fontSize="26" fontWeight="700">1/4</text>
          <text data-owner="tile-tail" x="1140" y="690" fill="#2D6A4F" fontSize="22" fontWeight="700">1/8 + 1/16 + ...</text>
        </>
      )}
      {levelNumber === 12 && (
        <>
          <text data-owner="geo-track" x="220" y="238" fill="#5E5A52" fontSize="21" fontWeight="700">GEOMETRIC TRACK (r = {l12Math.r.toFixed(2)})</text>
          <text data-owner="geo-blocks" x="220" y="625" fill="#1D4E89" fontSize="20" fontWeight="700">1 + r + r² + ...</text>
          <text data-owner="geo-limit-cap" x={Math.min(1480, l12Math.capX + 14)} y="290" fill="#2D6A4F" fontSize="21" fontWeight="700">1/(1-r) = {l12Math.limit.toFixed(3)}</text>
        </>
      )}
      {levelNumber === 13 && (
        <>
          <text data-owner="blowup-curve" x="240" y="235" fill="#B07D2B" fontSize="22" fontWeight="700">1 / (1 - r) → +∞</text>
          <text data-owner="wall-r-1" x="1505" y="235" fill="#C0392B" fontSize="22" fontWeight="700">r = 1</text>
          <text data-owner="overflow-bars" x="240" y="700" fill="#C0392B" fontSize="20" fontWeight="700">r = {params.r.toFixed(2)} ⇒ Sum = {l13Curve.curVal.toFixed(2)}</text>
        </>
      )}
      {levelNumber === 14 && (() => {
        const groups = Math.max(1, Math.min(4, Math.round(params.n)));
        const maxN = Math.pow(2, groups);
        let hSum = 0;
        for (let i = 1; i <= maxN; i++) hSum += 1 / i;
        return (
          <>
            <text data-owner="harmonic-bars" x="200" y="220" fill="#1D4E89" fontSize="22" fontWeight="700">HARMONIC TERMS 1/n (H_{maxN} = {hSum.toFixed(3)})</text>
            <text data-owner="oresme-groups" x="455" y="265" fill="#B07D2B" fontSize="19" fontWeight="700">{groups} Dyadic Group(s) &gt; {groups} × 1/2</text>
            <text data-owner="half-floor" x="1480" y="520" fill="#C0392B" fontSize="20" fontWeight="700">Floor = 1/2</text>
          </>
        );
      })()}
      {levelNumber === 15 && (
        <>
          <text data-owner="p-bars" x="210" y="265" fill="#5E5A52" fontSize="21" fontWeight="700">DECAY 1 / n^p (p = {params.p.toFixed(2)})</text>
          <text data-owner="p-gauge" x="1200" y="310" fill={l15Math.converges ? '#2D6A4F' : '#C0392B'} fontSize="24" fontWeight="700">{l15Math.converges ? 'CONVERGENT (p > 1)' : 'DIVERGENT (p ≤ 1)'}</text>
          <text data-owner="p-gauge" x="1200" y="380" fill="#1A1917" fontSize="21">S_12 = {l15Math.sum.toFixed(4)}</text>
          <text data-owner="p-gauge" x="1200" y="430" fill="#B07D2B" fontSize="20">ζ(2) = π²/6 ≈ 1.6449</text>
        </>
      )}
      {levelNumber === 16 && (
        <>
          <text data-owner="zigzag-path" x="220" y="220" fill="#1D4E89" fontSize="22" fontWeight="700">ALTERNATING SUM (N = {l16Path.count}): {l16Path.s.toFixed(4)}</text>
          <text data-owner="ln2-target" x="1420" y={740 - Math.LN2 * 420} fill="#2D6A4F" fontSize="21" fontWeight="700">ln 2 ≈ 0.6931</text>
        </>
      )}
      {levelNumber === 20 && (
        <>
          <text data-owner="strip-map" x="95" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">CRITICAL STRIP 0 &lt; σ &lt; 1</text>
          <text data-owner="strip-map" x="220" y="255" fill="#2D6A4F" fontSize="17" fontWeight="700">η(s) Converges</text>
          <text data-owner="strip-map" x={228 + params.sigma * 140} y={525 - params.t * 11} fill="#1D4E89" fontSize="16" fontWeight="700">s = {params.sigma.toFixed(2)} + {params.t.toFixed(2)}i</text>
          <text data-owner="pole-s1" x="370" y="546" fill="#C0392B" fontSize="18" fontWeight="700">Pole s = 1</text>
          <text data-owner="eta-bridge" x="556" y="514" fill="#B07D2B" fontSize="15" fontWeight="700">η/(1-2^(1-s))</text>
          <text data-owner="eta-w-panel" x="660" y="218" fill="#5E5A52" fontSize="20" fontWeight="700">w-PLANE (η ALTERNATING · N = 4000)</text>
          {l20Math.links.map((lk) => (
            <text
              key={`l20-lbl-${lk.n}`}
              data-owner={`eta-link-${lk.n}`}
              x={(lk.x1 + lk.x2) / 2 + 6}
              y={(lk.y1 + lk.y2) / 2 - 8}
              fill={lk.n % 2 === 1 ? '#2D6A4F' : '#B07D2B'}
              fontSize="15"
              fontWeight="700"
            >
              {lk.n === 1 ? '+1' : lk.n % 2 === 1 ? `+${lk.n}^(-s)` : `-${lk.n}^(-s)`}
            </text>
          ))}
          <text data-owner="eta-target" x="660" y="828" fill="#2D6A4F" fontSize="18" fontWeight="700">η(s) = {l20Math.etaVal.re.toFixed(4)} + {l20Math.etaVal.im.toFixed(4)}i{l20Math.isNearZero ? ' (ZERO!)' : ''}</text>
          <text data-owner="eta-spiral" x="660" y="865" fill="#1D4E89" fontSize="18" fontWeight="700">ζ(s) = {l20Math.zetaVal.re.toFixed(4)} + {l20Math.zetaVal.im.toFixed(4)}i</text>
          <text data-owner="eta-zoom-loupe" x="1320" y="218" fill="#2D6A4F" fontSize="20" fontWeight="700">{l20Math.zoomFactor.toFixed(1)}× MAGNIFIER · η(s) EYE</text>
          <text data-owner="eta-zoom-loupe" x="1320" y="828" fill="#B07D2B" fontSize="18" fontWeight="700">Exact η(s) = {l20Math.etaVal.re.toFixed(4)} + {l20Math.etaVal.im.toFixed(4)}i</text>
          <text data-owner="eta-zoom-chain" x="1320" y="865" fill="#2D6A4F" fontSize="17">Alternating tail n = 5..4000 locking onto η(s)</text>
        </>
      )}
    </>
  );

  return (
    <ObservatoryStage
      engineId="E2"
      spec={spec}
      stepIndex={stepIndex}
      inspectorOpen={inspectorOpen}
      hudHeader={hud.header}
      hudBadge={hud.badge}
      hudFooter={hud.footer}
      topology={topology}
      flows={flows}
      annotations={annotations}
    />
  );
}
