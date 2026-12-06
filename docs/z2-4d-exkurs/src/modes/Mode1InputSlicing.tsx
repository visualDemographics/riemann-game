import { useCallback, useEffect, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, clearGroup } from '../components/ThreeViewport.tsx';
import type { ThreeSceneContext } from '../components/ThreeViewport.tsx';
import { cyanMagentaColor, polarSliceTheta, sliceCurveY } from '../math/z2.ts';

interface Mode1InputSlicingProps {
  t: number; // x in [-1.6, 1.6] (or r in [0, 1.6] when polarSweep)
  polarSweep: boolean;
  onTogglePolarSweep: () => void;
}

const FLOOR_Y = -2.0;

export function Mode1InputSlicing({ t, polarSweep, onTogglePolarSweep }: Mode1InputSlicingProps) {
  const [showGhost, setShowGhost] = useState(true);
  const [markerPhase, setMarkerPhase] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      setMarkerPhase((p) => {
        const next = (p + dt * 0.32) % 1;
        return next < 0 ? next + 1 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onInitScene = useCallback((ctx: ThreeSceneContext) => {
    const grid = new THREE.GridHelper(6.8, 14, 0x334155, 0x1e293b);
    grid.position.y = FLOOR_Y;
    ctx.scene.add(grid);

    // Subtle (u, v) floor axes
    const uGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-3.4, FLOOR_Y + 0.01, 0),
      new THREE.Vector3(3.4, FLOOR_Y + 0.01, 0),
    ]);
    const vGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, FLOOR_Y + 0.01, -3.4),
      new THREE.Vector3(0, FLOOR_Y + 0.01, 3.4),
    ]);
    ctx.scene.add(
      new THREE.Line(uGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })),
    );
    ctx.scene.add(
      new THREE.Line(vGeo, new THREE.LineBasicMaterial({ color: 0xd4a346, transparent: true, opacity: 0.35 })),
    );
  }, []);

  const onUpdateScene = useCallback(
    (ctx: ThreeSceneContext) => {
      const { dynamicGroup } = ctx;
      clearGroup(dynamicGroup);

      const scaleUV = 0.72;
      const scaleY = 0.85;
      const samples = 96;

      // Optional Ghost 4D Sheet
      if (showGhost && !polarSweep) {
        const nx = 18;
        const ny = 28;
        const positions: number[] = [];
        const indices: number[] = [];
        for (let ix = 0; ix <= nx; ix++) {
          const xVal = -1.6 + (ix / nx) * 3.2;
          for (let iy = 0; iy <= ny; iy++) {
            const yVal = -2 + (iy / ny) * 4;
            const pt = sliceCurveY(xVal, yVal);
            positions.push(pt.u * scaleUV, pt.y * scaleY, -pt.v * scaleUV);
          }
        }
        for (let ix = 0; ix < nx; ix++) {
          for (let iy = 0; iy < ny; iy++) {
            const a = ix * (ny + 1) + iy;
            const b = a + 1;
            const c = a + (ny + 1);
            const d = c + 1;
            indices.push(a, b, c, b, d, c);
          }
        }
        const ghostGeo = new THREE.BufferGeometry();
        ghostGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        ghostGeo.setIndex(indices);
        ghostGeo.computeVertexNormals();
        const ghostMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          wireframe: true,
          transparent: true,
          opacity: 0.11,
        });
        dynamicGroup.add(new THREE.Mesh(ghostGeo, ghostMat));
      }

      // Active glowing 3D slice curve
      const curvePts: THREE.Vector3[] = [];
      const floorPts: THREE.Vector3[] = [];
      const colors: number[] = [];

      if (!polarSweep) {
        for (let i = 0; i <= samples; i++) {
          const frac = i / samples;
          const yVal = -2 + frac * 4;
          const pt = sliceCurveY(t, yVal);
          curvePts.push(new THREE.Vector3(pt.u * scaleUV, pt.y * scaleY, -pt.v * scaleUV));
          floorPts.push(new THREE.Vector3(pt.u * scaleUV, FLOOR_Y + 0.02, -pt.v * scaleUV));
          const [r, g, b] = cyanMagentaColor(frac);
          colors.push(r, g, b);
        }
      } else {
        const rVal = Math.max(0.05, Math.abs(t));
        for (let i = 0; i <= samples; i++) {
          const frac = i / samples;
          const th = -Math.PI + frac * 2 * Math.PI;
          const pt = polarSliceTheta(rVal, th);
          const yUp = (th / Math.PI) * 1.75;
          curvePts.push(new THREE.Vector3(pt.u * scaleUV, yUp, -pt.v * scaleUV));
          floorPts.push(new THREE.Vector3(pt.u * scaleUV, FLOOR_Y + 0.02, -pt.v * scaleUV));
          const [r, g, b] = cyanMagentaColor(frac);
          colors.push(r, g, b);
        }
      }

      const catmull = new THREE.CatmullRomCurve3(curvePts);
      const tubeGeo = new THREE.TubeGeometry(catmull, samples, 0.048, 10, false);
      const posAttr = tubeGeo.attributes.position;
      const tubeColors = new Float32Array(posAttr.count * 3);
      for (let i = 0; i < posAttr.count; i++) {
        const segIdx = Math.min(samples, Math.floor((i / posAttr.count) * samples));
        const frac = segIdx / samples;
        const [r, g, b] = cyanMagentaColor(frac);
        tubeColors[i * 3] = r;
        tubeColors[i * 3 + 1] = g;
        tubeColors[i * 3 + 2] = b;
      }
      tubeGeo.setAttribute('color', new THREE.BufferAttribute(tubeColors, 3));
      const tubeMat = new THREE.MeshBasicMaterial({ vertexColors: true });
      dynamicGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      // Dashed amber shadow on floor (u, v)
      const shadowGeo = new THREE.BufferGeometry().setFromPoints(floorPts);
      const shadowLine = new THREE.Line(
        shadowGeo,
        new THREE.LineDashedMaterial({ color: 0xd4a346, dashSize: 0.16, gapSize: 0.1 }),
      );
      shadowLine.computeLineDistances();
      dynamicGroup.add(shadowLine);

      // Vertical drop line at vertex y = 0 (or theta = 0)
      const vertex3D = curvePts[Math.floor(samples / 2)];
      const vertexFloor = floorPts[Math.floor(samples / 2)];
      const dropGeo = new THREE.BufferGeometry().setFromPoints([vertex3D, vertexFloor]);
      const dropLine = new THREE.Line(
        dropGeo,
        new THREE.LineDashedMaterial({ color: 0xd4a346, dashSize: 0.1, gapSize: 0.08, transparent: true, opacity: 0.75 }),
      );
      dropLine.computeLineDistances();
      dynamicGroup.add(dropLine);

      const vertexDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xd4a346 }),
      );
      vertexDot.position.copy(vertex3D);
      dynamicGroup.add(vertexDot);

      // Animated arrow marker moving along increasing y / theta
      const safePhase = Math.max(0.005, Math.min(0.995, markerPhase));
      const markerPt = catmull.getPointAt(safePhase);
      const tangent = catmull.getTangentAt(safePhase).normalize();
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.28, 14),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
      );
      cone.position.copy(markerPt);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      dynamicGroup.add(cone);
    },
    [t, polarSweep, showGhost, markerPhase],
  );

  const isFold = !polarSweep && Math.abs(t) < 0.06;

  return (
    <ThreeViewport
      initialCameraPos={[4.6, 3.1, 5.2]}
      onInitScene={onInitScene}
      onUpdateScene={onUpdateScene}
      depsKey={`${t.toFixed(3)}-${polarSweep}-${showGhost}-${markerPhase.toFixed(3)}`}
    >
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowGhost((g) => !g)}
          disabled={polarSweep}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur transition ${
            showGhost && !polarSweep
              ? 'border-sky-400/70 bg-sky-500/20 text-sky-200'
              : 'border-slate-700/80 bg-[#0D1426]/90 text-slate-300 hover:border-slate-500 disabled:opacity-40'
          }`}
        >
          Show Ghost 4D Sheet
        </button>
        <button
          type="button"
          onClick={onTogglePolarSweep}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur transition ${
            polarSweep
              ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
              : 'border-slate-700/80 bg-[#0D1426]/90 text-slate-300 hover:border-slate-500'
          }`}
        >
          Polar r-Sweep
        </button>
      </div>

      {isFold && (
        <div className="pointer-events-none absolute left-1/2 top-14 z-10 -translate-x-1/2 rounded-full border border-amber-400/60 bg-amber-500/15 px-3.5 py-1 text-xs font-medium text-amber-200 shadow-lg backdrop-blur">
          Folds flat onto v = 0 — crossing x = 0 reverses v (2-to-1 double cover)
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-lg border border-slate-800/80 bg-[#0D1426]/85 px-2.5 py-1 text-[11px] text-slate-400 backdrop-blur">
        Axes: floor = (u, v) · vertical = {polarSweep ? 'θ ∈ [−π, π]' : 'y ∈ [−2, 2]'}
      </div>
    </ThreeViewport>
  );
}
