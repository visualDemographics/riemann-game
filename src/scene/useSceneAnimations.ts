import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { computeCameraViewBox, computeVisibilityMap } from './parseSceneSpec.ts';
import type { AnimateAction, ParsedSceneSpec } from './types.ts';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getTargetElement(svg: SVGSVGElement, id: string): SVGGraphicsElement | null {
  return svg.querySelector<SVGGraphicsElement>(`[data-id="${id}"]`);
}

function createFlowPackets(
  svg: SVGSVGElement,
  pathId: string,
  color: string,
  packetCount: number,
  reduced: boolean,
) {
  const flowsLayer = svg.querySelector('#layer-flows');
  const pathEl = svg.querySelector<SVGGeometryElement>(`#${pathId}, [data-id="${pathId}"] path, path[data-id="${pathId}"]`);
  if (!flowsLayer || !pathEl || typeof pathEl.getTotalLength !== 'function') return;

  const totalLen = pathEl.getTotalLength();
  if (!Number.isFinite(totalLen) || totalLen <= 0) return;

  const count = Math.max(1, Math.min(8, packetCount));
  for (let i = 0; i < count; i++) {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', '5.5');
    dot.setAttribute('fill', color);
    dot.setAttribute('class', 'dsl-flow-packet');
    dot.setAttribute('data-owner', pathId);
    flowsLayer.appendChild(dot);

    const startFrac = i / count;
    const pt = pathEl.getPointAtLength(startFrac * totalLen);
    dot.setAttribute('cx', String(pt.x));
    dot.setAttribute('cy', String(pt.y));

    if (!reduced) {
      const proxy = { t: startFrac };
      gsap.to(proxy, {
        t: startFrac + 1,
        duration: 2.2,
        repeat: -1,
        ease: 'none',
        onUpdate: () => {
          const frac = proxy.t % 1;
          const p = pathEl.getPointAtLength(frac * totalLen);
          dot.setAttribute('cx', String(p.x));
          dot.setAttribute('cy', String(p.y));
        },
      });
    }
  }
}

function runAction(
  svg: SVGSVGElement,
  action: AnimateAction,
  reduced: boolean,
  cleanups: Array<() => void>,
) {
  switch (action.primitive) {
    case 'reset':
      return;
    case 'pulse': {
      for (const id of action.args) {
        const el = getTargetElement(svg, id);
        if (!el || reduced) continue;
        gsap.to(el, {
          opacity: 0.65,
          duration: 0.75,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        });
      }
      return;
    }
    case 'flow': {
      const pathId = action.args[0];
      const color = action.args[1] ?? '#1D4E89';
      const packets = Number(action.args[2] ?? '2');
      if (pathId) createFlowPackets(svg, pathId, color, packets, reduced);
      return;
    }
    case 'grow': {
      const barId = action.args[0];
      const dir = action.args[1] ?? 'left';
      if (!barId) return;
      const el = getTargetElement(svg, barId);
      if (!el) return;
      if (reduced) return;
      gsap.from(el, {
        scaleX: dir === 'left' ? 0 : 1,
        scaleY: dir === 'bottom' ? 0 : 1,
        transformOrigin: dir === 'bottom' ? 'bottom center' : 'left center',
        duration: 0.7,
        ease: 'power2.out',
      });
      return;
    }
    case 'trace': {
      const pathId = action.args[0];
      const arg2 = action.args[2];
      const arg3 = action.args[3];
      const arg2IsNum = arg2 !== undefined && arg2 !== '' && !Number.isNaN(Number(arg2));
      const followerId = arg2 && arg2 !== '-' && !arg2IsNum ? arg2 : undefined;
      const delay = Math.max(
        0,
        arg2IsNum ? Number(arg2) : arg3 !== undefined && !Number.isNaN(Number(arg3)) ? Number(arg3) : 0,
      );
      if (!pathId || reduced) return;
      const pathEl = svg.querySelector<SVGGeometryElement>(
        `#${pathId}, [data-id="${pathId}"] path, path[data-id="${pathId}"]`,
      );
      if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;
      const len = pathEl.getTotalLength();
      if (!Number.isFinite(len) || len <= 0) return;
      const dashLen = Math.ceil(len) + 6;
      const origDashArray = pathEl.getAttribute('stroke-dasharray');
      const followerEl = followerId ? getTargetElement(svg, followerId) : null;
      const followerLine = followerEl?.querySelector<SVGLineElement>('line') ?? null;
      const followerDot = followerEl?.querySelector<SVGCircleElement>('circle') ?? null;
      pathEl.style.strokeDasharray = `${dashLen} ${dashLen}`;
      pathEl.style.strokeDashoffset = `${dashLen}`;
      cleanups.push(() => {
        pathEl.style.strokeDasharray = '';
        pathEl.style.strokeDashoffset = '';
      });
      if (followerLine) {
        const origX2 = followerLine.getAttribute('x2');
        const origY2 = followerLine.getAttribute('y2');
        const origCx = followerDot?.getAttribute('cx') ?? null;
        const origCy = followerDot?.getAttribute('cy') ?? null;
        const startPt = pathEl.getPointAtLength(0);
        followerLine.setAttribute('x2', startPt.x.toFixed(1));
        followerLine.setAttribute('y2', startPt.y.toFixed(1));
        if (followerDot) {
          followerDot.setAttribute('cx', startPt.x.toFixed(1));
          followerDot.setAttribute('cy', startPt.y.toFixed(1));
        }
        const proxy = { frac: 0 };
        gsap.to(proxy, {
          frac: 1,
          duration: 1.35,
          delay,
          ease: 'power2.inOut',
          onUpdate: () => {
            const d = proxy.frac * len;
            pathEl.style.strokeDashoffset = String(Math.max(0, dashLen - d));
            const pt = pathEl.getPointAtLength(d);
            followerLine.setAttribute('x2', pt.x.toFixed(1));
            followerLine.setAttribute('y2', pt.y.toFixed(1));
            if (followerDot) {
              followerDot.setAttribute('cx', pt.x.toFixed(1));
              followerDot.setAttribute('cy', pt.y.toFixed(1));
            }
          },
          onComplete: () => {
            pathEl.style.strokeDasharray = origDashArray ?? '';
            pathEl.style.strokeDashoffset = '';
            if (origX2 !== null) followerLine.setAttribute('x2', origX2);
            if (origY2 !== null) followerLine.setAttribute('y2', origY2);
            if (followerDot && origCx !== null) followerDot.setAttribute('cx', origCx);
            if (followerDot && origCy !== null) followerDot.setAttribute('cy', origCy);
          },
        });
        return;
      }
      const proxy = { frac: 0 };
      gsap.to(proxy, {
        frac: 1,
        duration: delay > 0 ? 1.65 : 1.15,
        delay,
        ease: 'power1.inOut',
        onUpdate: () => {
          pathEl.style.strokeDashoffset = String(Math.max(0, dashLen * (1 - proxy.frac)));
        },
        onComplete: () => {
          pathEl.style.strokeDasharray = origDashArray ?? '';
          pathEl.style.strokeDashoffset = '';
        },
      });
      return;
    }
    case 'spin': {
      const groupId = action.args[0];
      const deg = Number(action.args[1] ?? '180');
      const speed = Number(action.args[2] ?? '1');
      const fromDeg = Number(action.args[3] ?? '0');
      const steps = Math.max(1, Math.round(Number(action.args[4] ?? '1')));
      if (!groupId || reduced) return;
      const el = getTargetElement(svg, groupId);
      if (!el) return;
      const origin = el.getAttribute('data-origin') ?? '960 540';
      if (steps > 1) {
        const stepDuration = Math.max(0.45, 0.72 / Math.max(0.2, speed));
        const pauseDuration = 0.42;
        const tl = gsap.timeline();
        gsap.set(el, { rotation: fromDeg, svgOrigin: origin });
        for (let i = 1; i <= steps; i++) {
          const targetAngle = fromDeg + ((deg - fromDeg) * i) / steps;
          tl.to(
            el,
            {
              rotation: targetAngle,
              svgOrigin: origin,
              duration: stepDuration,
              ease: 'power2.inOut',
            },
            i === 1 ? 0.15 : `+=${pauseDuration}`,
          );
        }
        return;
      }
      gsap.fromTo(
        el,
        { rotation: fromDeg, svgOrigin: origin },
        {
          rotation: deg,
          svgOrigin: origin,
          duration: Math.max(0.5, 1.15 / Math.max(0.2, speed)),
          ease: 'power2.inOut',
        },
      );
      return;
    }
    case 'sweep': {
      const targetId = action.args[0];
      const fromScale = Number(action.args[1] ?? '0.3');
      const toScale = Number(action.args[2] ?? '1.4');
      const delay = Math.max(0, Number(action.args[3] ?? '0'));
      if (!targetId || reduced) return;
      const el = getTargetElement(svg, targetId);
      if (!el) return;
      const lines = el.querySelectorAll<SVGLineElement>('line');
      const line = lines.length === 1 ? lines[0] : null;
      const circle = el.querySelector<SVGCircleElement>('circle');
      const dur = delay > 0 ? 0.6 : 0.95;
      if (line) {
        const x1 = Number(line.getAttribute('x1') ?? '0');
        const y1 = Number(line.getAttribute('y1') ?? '0');
        const x2 = Number(line.getAttribute('x2') ?? '0');
        const y2 = Number(line.getAttribute('y2') ?? '0');
        const dx = x2 - x1;
        const dy = y2 - y1;
        if (delay > 0) {
          gsap.fromTo(line, { opacity: 0 }, { opacity: 1, duration: 0.08, delay });
          svg.querySelectorAll<SVGElement>(`[data-owner="${targetId}"]`).forEach((lbl) => {
            gsap.fromTo(lbl, { opacity: 0 }, { opacity: 1, duration: 0.14, delay });
          });
        }
        gsap.fromTo(
          line,
          { attr: { x2: x1 + dx * fromScale, y2: y1 + dy * fromScale } },
          {
            attr: { x2: x1 + dx * toScale, y2: y1 + dy * toScale },
            duration: dur,
            delay,
            ease: 'power2.out',
          },
        );
        if (circle) {
          if (delay > 0) {
            gsap.fromTo(circle, { opacity: 0 }, { opacity: 1, duration: 0.08, delay });
          }
          gsap.fromTo(
            circle,
            { attr: { cx: x1 + dx * fromScale, cy: y1 + dy * fromScale } },
            {
              attr: { cx: x1 + dx * toScale, cy: y1 + dy * toScale },
              duration: dur,
              delay,
              ease: 'power2.out',
            },
          );
        }
        return;
      }
      if (circle && lines.length === 0) {
        const origR = Number(circle.getAttribute('r') ?? '10');
        cleanups.push(() => {
          circle.setAttribute('r', String(origR));
        });
        gsap.fromTo(
          circle,
          { attr: { r: origR * fromScale } },
          { attr: { r: origR * toScale }, duration: dur, delay, ease: 'power2.inOut' },
        );
        return;
      }
      const origin = el.getAttribute('data-origin') ?? '960 540';
      cleanups.push(() => {
        gsap.set(el, { scale: 1, svgOrigin: origin });
      });
      gsap.fromTo(
        el,
        { scale: fromScale, svgOrigin: origin },
        {
          scale: toScale,
          svgOrigin: origin,
          duration: dur,
          delay,
          ease: 'power2.inOut',
        },
      );
      return;
    }
    default:
      return;
  }
}

export function useSceneAnimations(
  svgRef: RefObject<SVGSVGElement | null>,
  spec: ParsedSceneSpec | undefined,
  stepIndex: number,
) {
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !spec) return;

    const cue = spec.cues[stepIndex] ?? spec.cues[0];
    if (!cue) return;

    const reduced = prefersReducedMotion();
    const visibility = computeVisibilityMap(spec, stepIndex);
    const targetVB = computeCameraViewBox(spec, cue.camera);
    const vbString = `${targetVB.x} ${targetVB.y} ${targetVB.w} ${targetVB.h}`;

    // Clear any leftover dynamic flow packets from prior steps before running new context
    svg.querySelectorAll('.dsl-flow-packet').forEach((n) => n.remove());
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      // 1. Camera viewBox transition
      if (reduced) {
        svg.setAttribute('viewBox', vbString);
      } else {
        gsap.to(svg, {
          attr: { viewBox: vbString },
          duration: 0.65,
          ease: 'power3.inOut',
        });
      }

      // 2. Three-Plane visibility (geometry + bound data-owner annotations)
      for (const [id, opacity] of Object.entries(visibility)) {
        const nodes = svg.querySelectorAll<SVGElement>(
          `[data-id="${id}"], [data-owner="${id}"]`,
        );
        nodes.forEach((node) => {
          node.style.pointerEvents = opacity === 0 ? 'none' : 'auto';
          if (reduced) {
            node.style.opacity = String(opacity);
          } else {
            gsap.to(node, {
              opacity,
              duration: 0.35,
              ease: 'power2.out',
            });
          }
        });
      }

      // 3. Execute step Animate DSL primitives
      for (const action of cue.animate) {
        runAction(svg, action, reduced, cleanups);
      }
    }, svg);

    return () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
      svg.querySelectorAll('.dsl-flow-packet').forEach((n) => n.remove());
    };
  }, [svgRef, spec, stepIndex]);
}
