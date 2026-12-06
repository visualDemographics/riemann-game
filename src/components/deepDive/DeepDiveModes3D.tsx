import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  clearThreeGroup,
  ThreeFolioViewport,
  type ThreeFolioContext,
} from './ThreeFolioViewport.tsx';
import {
  folioCoolWarmColor,
  folioSliceColor,
  harmonicGradients,
  harmonicSlice,
  inputOutputTurn,
  levelSetBranches,
  numericalContourIntegral,
  numericalCurl,
  polyaField,
  saddleHeight,
  z2Gradients,
  zeroLevelLines,
  type PolyaFnId,
} from '../../math/z2Exkurs.ts';

const FLOOR_M1 = -2.1;
const FLOOR_M2 = -1.85;
const FLOOR_M4 = -2.1;

/* -------------------------------------------------------------------------- */
/*  Mode 1 · Input Slicing on the 3D Saddle (Twin of Mode 4)                  */
/* -------------------------------------------------------------------------- */
export function FolioMode1InputSlicing({
  t,
  polarSweep,
  onTogglePolarSweep,
}: {
  readonly t: number;
  readonly polarSweep: boolean;
  readonly onTogglePolarSweep: () => void;
}) {
  const [wireOnly, setWireOnly] = useState(false);
  const [showGrads, setShowGrads] = useState(true);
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

  const onInitScene = useCallback((ctx: ThreeFolioContext) => {
    const grid = new THREE.GridHelper(5.6, 12, 0xc8c0b0, 0xe4dec9);
    grid.position.y = FLOOR_M1;
    ctx.scene.add(grid);
  }, []);

  const onUpdateScene = useCallback(
    (ctx: ThreeFolioContext) => {
      const { dynamicGroup } = ctx;
      clearThreeGroup(dynamicGroup);

      const bound = 2.0;
      const segs = 36;
      const uScale = 0.42;
      const samples = 96;

      // Translucent 3D saddle u = x^2 - y^2 (exact twin of Mode 4)
      const positions: number[] = [];
      const indices: number[] = [];
      for (let ix = 0; ix <= segs; ix++) {
        const x = -bound + (ix / segs) * (2 * bound);
        for (let iy = 0; iy <= segs; iy++) {
          const y = -bound + (iy / segs) * (2 * bound);
          positions.push(x, saddleHeight(x, y) * uScale, -y);
        }
      }
      for (let ix = 0; ix < segs; ix++) {
        for (let iy = 0; iy < segs; iy++) {
          const a = ix * (segs + 1) + iy;
          const b = a + 1;
          const c = a + (segs + 1);
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }

      const saddleGeo = new THREE.BufferGeometry();
      saddleGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      saddleGeo.setIndex(indices);
      saddleGeo.computeVertexNormals();

      if (!wireOnly) {
        dynamicGroup.add(
          new THREE.Mesh(
            saddleGeo,
            new THREE.MeshPhongMaterial({
              color: 0x1d4e89,
              transparent: true,
              opacity: 0.16,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          ),
        );
      }
      dynamicGroup.add(
        new THREE.Mesh(
          saddleGeo,
          new THREE.MeshBasicMaterial({ color: 0x5e5a52, wireframe: true, transparent: true, opacity: 0.22 }),
        ),
      );

      // Glowing input slice riding directly on the 3D saddle + dashed floor shadow
      const surfPts: THREE.Vector3[] = [];
      const floorPts: THREE.Vector3[] = [];

      if (!polarSweep) {
        for (let i = 0; i <= samples; i++) {
          const yVal = -bound + (i / samples) * (2 * bound);
          const uVal = saddleHeight(t, yVal);
          surfPts.push(new THREE.Vector3(t, uVal * uScale + 0.025, -yVal));
          floorPts.push(new THREE.Vector3(t, FLOOR_M1 + 0.02, -yVal));
        }

        // Subtle translucent vertical slicing plane x = t
        const planeGeo = new THREE.PlaneGeometry(bound * 2, 3.6);
        const planeMat = new THREE.MeshBasicMaterial({
          color: 0xb07d2b,
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const slicePlane = new THREE.Mesh(planeGeo, planeMat);
        slicePlane.rotation.y = Math.PI / 2;
        slicePlane.position.set(t, -0.25, 0);
        dynamicGroup.add(slicePlane);
      } else {
        const rVal = Math.max(0.08, Math.abs(t));
        for (let i = 0; i <= samples; i++) {
          const th = (i / samples) * 2 * Math.PI;
          const x = rVal * Math.cos(th);
          const y = rVal * Math.sin(th);
          const uVal = saddleHeight(x, y);
          surfPts.push(new THREE.Vector3(x, uVal * uScale + 0.025, -y));
          floorPts.push(new THREE.Vector3(x, FLOOR_M1 + 0.02, -y));
        }
      }

      const catmull = new THREE.CatmullRomCurve3(surfPts, polarSweep);
      const tubeGeo = new THREE.TubeGeometry(catmull, samples, 0.055, 10, polarSweep);
      const posAttr = tubeGeo.attributes.position;
      const tubeColors = new Float32Array(posAttr.count * 3);
      for (let i = 0; i < posAttr.count; i++) {
        const frac = Math.min(samples, Math.floor((i / posAttr.count) * samples)) / samples;
        const [r, g, b] = folioSliceColor(frac);
        tubeColors[i * 3] = r;
        tubeColors[i * 3 + 1] = g;
        tubeColors[i * 3 + 2] = b;
      }
      tubeGeo.setAttribute('color', new THREE.BufferAttribute(tubeColors, 3));
      dynamicGroup.add(new THREE.Mesh(tubeGeo, new THREE.MeshBasicMaterial({ vertexColors: true })));

      const shadowLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(floorPts),
        new THREE.LineDashedMaterial({ color: 0xb07d2b, dashSize: 0.14, gapSize: 0.09 }),
      );
      shadowLine.computeLineDistances();
      dynamicGroup.add(shadowLine);

      // Vertex drop line at y = 0 (Cartesian) or theta = 0 (Polar)
      const vertexIdx = polarSweep ? 0 : Math.floor(samples / 2);
      const vertex3D = surfPts[vertexIdx];
      const vertexFloor = floorPts[vertexIdx];
      const dropLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([vertex3D, vertexFloor]),
        new THREE.LineDashedMaterial({ color: 0xb07d2b, dashSize: 0.1, gapSize: 0.08 }),
      );
      dropLine.computeLineDistances();
      dynamicGroup.add(dropLine);

      const vertexDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xb07d2b }),
      );
      vertexDot.position.copy(vertex3D);
      dynamicGroup.add(vertexDot);

      // Animated arrow cone gliding along increasing y / theta
      const safePhase = Math.max(0.005, Math.min(0.995, markerPhase));
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.105, 0.28, 14),
        new THREE.MeshBasicMaterial({ color: 0x1a1917 }),
      );
      cone.position.copy(catmull.getPointAt(safePhase));
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), catmull.getTangentAt(safePhase).normalize());
      dynamicGroup.add(cone);

      // Optional orthogonal gradients ∇u ⊥ ∇v at sample point on the slice
      if (showGrads) {
        const gx = polarSweep ? Math.max(0.35, Math.abs(t)) * Math.cos(0.45) : t;
        const gy = polarSweep ? Math.max(0.35, Math.abs(t)) * Math.sin(0.45) : 0.72;
        if (Math.hypot(gx, gy) > 0.12 && Math.abs(gx) <= bound && Math.abs(gy) <= bound) {
          const uVal = saddleHeight(gx, gy);
          const { gradU, gradV } = z2Gradients(gx, gy);
          const gLen = Math.hypot(gradU.x, gradU.y) || 1;
          const step = 0.68;
          const uux = (gradU.x / gLen) * step;
          const uuy = (gradU.y / gLen) * step;
          const uvx = (gradV.x / gLen) * step;
          const uvy = (gradV.y / gLen) * step;

          const pSurf = new THREE.Vector3(gx, uVal * uScale + 0.05, -gy);
          const pFloor = new THREE.Vector3(gx, FLOOR_M1 + 0.04, -gy);

          const du = gradU.x * uux + gradU.y * uuy;
          const dirU3D = new THREE.Vector3(uux, du * uScale, -uuy);
          dynamicGroup.add(
            new THREE.ArrowHelper(dirU3D.clone().normalize(), pSurf, Math.min(1.0, dirU3D.length()), 0x1d4e89, 0.2, 0.11),
          );
          dynamicGroup.add(
            new THREE.ArrowHelper(new THREE.Vector3(uux, 0, -uuy).normalize(), pFloor, step, 0x1d4e89, 0.17, 0.095),
          );
          dynamicGroup.add(
            new THREE.ArrowHelper(new THREE.Vector3(uvx, 0, -uvy).normalize(), pFloor, step, 0x2d6a4f, 0.17, 0.095),
          );
        }
      }
    },
    [t, polarSweep, wireOnly, showGrads, markerPhase],
  );

  const isFold = !polarSweep && Math.abs(t) < 0.06;

  return (
    <ThreeFolioViewport
      initialCameraPos={[4.1, 3.2, 4.4]}
      onInitScene={onInitScene}
      onUpdateScene={onUpdateScene}
      depsKey={`${t.toFixed(3)}-${polarSweep}-${wireOnly}-${showGrads}-${markerPhase.toFixed(3)}`}
    >
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowGrads((g) => !g)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
            showGrads
              ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B]'
          }`}
        >
          Gradients ∇u ⊥ ∇v
        </button>
        <button
          type="button"
          onClick={() => setWireOnly((w) => !w)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
            wireOnly
              ? 'border-[#B07D2B] bg-[#B07D2B] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B]'
          }`}
        >
          Wireframe Only
        </button>
        <button
          type="button"
          onClick={onTogglePolarSweep}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
            polarSweep
              ? 'border-[#B07D2B] bg-[#B07D2B] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B]'
          }`}
        >
          Polar r-Sweep
        </button>
      </div>

      {isFold && (
        <div className="pointer-events-none absolute left-1/2 top-14 z-10 -translate-x-1/2 rounded-[2px] border border-[#D8D2C5] border-l-[3px] border-l-[#B07D2B] bg-[#FCFBF7]/95 px-3 py-1 font-folio-mono text-xs font-semibold text-[#1A1917] shadow-xs">
          x = 0 fold · <span className="text-[#C0392B]">u = −y²</span> (v = 0) — crossing reverses v
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/95 px-3 py-1.5 font-folio-mono text-[11px] text-[#1A1917] shadow-xs">
        <span>
          Saddle u = x² − y² · {polarSweep ? `r = ${Math.abs(t).toFixed(2)}` : `x = ${t.toFixed(2)}`}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#B07D2B]" />
          Floor slice
        </span>
        {showGrads && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#1D4E89]" />
              ∇u
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2D6A4F]" />
              ∇v (90°)
            </span>
          </>
        )}
      </div>
    </ThreeFolioViewport>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mode 2 · 4D Rigid Rotation                                                */
/* -------------------------------------------------------------------------- */
export function FolioMode2RigidRotation({ t }: { readonly t: number }) {
  const [ioTurn, setIoTurn] = useState(false);
  const [showGrads, setShowGrads] = useState(true);

  const onInitScene = useCallback((ctx: ThreeFolioContext) => {
    const grid = new THREE.GridHelper(5.4, 12, 0xc8c0b0, 0xe4dec9);
    grid.position.y = FLOOR_M2;
    ctx.scene.add(grid);
  }, []);

  const onUpdateScene = useCallback(
    (ctx: ThreeFolioContext) => {
      const { dynamicGroup } = ctx;
      clearThreeGroup(dynamicGroup);

      const span = 1.8;
      const segs = 40;
      const positions: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];

      for (let ix = 0; ix <= segs; ix++) {
        const x = -span + (ix / segs) * (2 * span);
        for (let iy = 0; iy <= segs; iy++) {
          const y = -span + (iy / segs) * (2 * span);
          if (!ioTurn) {
            const { h, c4 } = harmonicSlice(x, y, t);
            positions.push(x, h * 0.34, -y);
            const [r, g, b] = folioCoolWarmColor(c4, 4.5);
            colors.push(r, g, b);
          } else {
            const { px, py, pz, v } = inputOutputTurn(x, y, t);
            positions.push(px * 0.68, pz * 0.42, -py * 0.85);
            const [r, g, b] = folioCoolWarmColor(v, 4.5);
            colors.push(r, g, b);
          }
        }
      }

      for (let ix = 0; ix < segs; ix++) {
        for (let iy = 0; iy < segs; iy++) {
          const a = ix * (segs + 1) + iy;
          const b = a + 1;
          const c = a + (segs + 1);
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      dynamicGroup.add(
        new THREE.Mesh(
          geo,
          new THREE.MeshPhongMaterial({
            vertexColors: true,
            side: THREE.DoubleSide,
            shininess: 30,
            transparent: true,
            opacity: 0.9,
          }),
        ),
      );
      dynamicGroup.add(
        new THREE.Mesh(
          geo,
          new THREE.MeshBasicMaterial({ color: 0x1a1917, wireframe: true, transparent: true, opacity: 0.15 }),
        ),
      );

      if (!ioTurn) {
        for (const [p0, p1] of zeroLevelLines(t, span)) {
          dynamicGroup.add(
            new THREE.Line(
              new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(p0.x, FLOOR_M2 + 0.02, -p0.y),
                new THREE.Vector3(p1.x, FLOOR_M2 + 0.02, -p1.y),
              ]),
              new THREE.LineBasicMaterial({ color: 0xb07d2b }),
            ),
          );
          dynamicGroup.add(
            new THREE.Line(
              new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(p0.x, 0.02, -p0.y),
                new THREE.Vector3(p1.x, 0.02, -p1.y),
              ]),
              new THREE.LineBasicMaterial({ color: 0xb07d2b, transparent: true, opacity: 0.7 }),
            ),
          );
        }

        if (showGrads) {
          const px = 0.82;
          const py = 0.68;
          const { h } = harmonicSlice(px, py, t);
          const { gradH, gradC4 } = harmonicGradients(px, py, t);
          const gLen = Math.hypot(gradH.x, gradH.y) || 1;
          const step = 0.72;
          const uhx = (gradH.x / gLen) * step;
          const uhy = (gradH.y / gLen) * step;
          const ucx = (gradC4.x / gLen) * step;
          const ucy = (gradC4.y / gLen) * step;

          const pSurf = new THREE.Vector3(px, h * 0.34 + 0.04, -py);
          const pFloor = new THREE.Vector3(px, FLOOR_M2 + 0.04, -py);

          const pin = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 14, 14),
            new THREE.MeshBasicMaterial({ color: 0x1a1917 }),
          );
          pin.position.copy(pSurf);
          dynamicGroup.add(pin);

          const dropLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([pSurf, pFloor]),
            new THREE.LineDashedMaterial({ color: 0x5e5a52, dashSize: 0.09, gapSize: 0.07 }),
          );
          dropLine.computeLineDistances();
          dynamicGroup.add(dropLine);

          const dh = gradH.x * uhx + gradH.y * uhy;
          const surfDir = new THREE.Vector3(uhx, dh * 0.34, -uhy);
          dynamicGroup.add(
            new THREE.ArrowHelper(surfDir.clone().normalize(), pSurf, Math.min(1.05, surfDir.length()), 0x1d4e89, 0.22, 0.12),
          );
          dynamicGroup.add(
            new THREE.ArrowHelper(new THREE.Vector3(uhx, 0, -uhy).normalize(), pFloor, step, 0x1d4e89, 0.18, 0.1),
          );
          dynamicGroup.add(
            new THREE.ArrowHelper(new THREE.Vector3(ucx, 0, -ucy).normalize(), pFloor, step, 0x2d6a4f, 0.18, 0.1),
          );
        }
      }
    },
    [t, ioTurn, showGrads],
  );

  return (
    <ThreeFolioViewport
      initialCameraPos={[3.8, 3.3, 4.2]}
      onInitScene={onInitScene}
      onUpdateScene={onUpdateScene}
      depsKey={`${t.toFixed(3)}-${ioTurn}-${showGrads}`}
    >
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowGrads((g) => !g)}
          disabled={ioTurn}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
            showGrads && !ioTurn
              ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B] disabled:opacity-40'
          }`}
        >
          Gradients ∇h ⊥ ∇c
        </button>
        <button
          type="button"
          onClick={() => setIoTurn((v) => !v)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
            ioTurn
              ? 'border-[#B07D2B] bg-[#B07D2B] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B]'
          }`}
        >
          Input–Output 4D Turn
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/95 px-3 py-1.5 font-folio-mono text-[11px] text-[#1A1917] shadow-xs">
        <span className="text-[#5E5A52]">
          {ioTurn ? 'Color: v = 2xy' : 'Color: 4th coord c(x,y,t)'}
        </span>
        {!ioTurn && showGrads && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#1D4E89]" />
              ∇h (uphill)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2D6A4F]" />
              ∇c (90°)
            </span>
          </>
        )}
        {!ioTurn && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#B07D2B]" />
            h = 0 floor lines
          </span>
        )}
      </div>
    </ThreeFolioViewport>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mode 4 · Output-Height Tomography                                         */
/* -------------------------------------------------------------------------- */
export function FolioMode4OutputTomography({ t }: { readonly t: number }) {
  const [wireOnly, setWireOnly] = useState(false);
  const [showGrads, setShowGrads] = useState(true);

  const onInitScene = useCallback((ctx: ThreeFolioContext) => {
    const grid = new THREE.GridHelper(5.6, 12, 0xc8c0b0, 0xe4dec9);
    grid.position.y = FLOOR_M4;
    ctx.scene.add(grid);
  }, []);

  const onUpdateScene = useCallback(
    (ctx: ThreeFolioContext) => {
      const { dynamicGroup } = ctx;
      clearThreeGroup(dynamicGroup);

      const bound = 2.0;
      const segs = 36;
      const uScale = 0.42;

      const positions: number[] = [];
      const indices: number[] = [];
      for (let ix = 0; ix <= segs; ix++) {
        const x = -bound + (ix / segs) * (2 * bound);
        for (let iy = 0; iy <= segs; iy++) {
          const y = -bound + (iy / segs) * (2 * bound);
          positions.push(x, saddleHeight(x, y) * uScale, -y);
        }
      }
      for (let ix = 0; ix < segs; ix++) {
        for (let iy = 0; iy < segs; iy++) {
          const a = ix * (segs + 1) + iy;
          const b = a + 1;
          const c = a + (segs + 1);
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }

      const saddleGeo = new THREE.BufferGeometry();
      saddleGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      saddleGeo.setIndex(indices);
      saddleGeo.computeVertexNormals();

      if (!wireOnly) {
        dynamicGroup.add(
          new THREE.Mesh(
            saddleGeo,
            new THREE.MeshPhongMaterial({
              color: 0x1d4e89,
              transparent: true,
              opacity: 0.16,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          ),
        );
      }
      dynamicGroup.add(
        new THREE.Mesh(
          saddleGeo,
          new THREE.MeshBasicMaterial({ color: 0x5e5a52, wireframe: true, transparent: true, opacity: 0.22 }),
        ),
      );

      const isZero = Math.abs(t) < 0.04;
      const branches = levelSetBranches(t, bound, 76);

      branches.forEach((pts, idx) => {
        if (pts.length < 2) return;
        const surfVecs = pts.map((p) => new THREE.Vector3(p.x, p.u * uScale + 0.02, -p.y));
        const floorVecs = pts.map((p) => new THREE.Vector3(p.x, FLOOR_M4 + 0.02, -p.y));
        const curveColor = isZero ? (idx === 0 ? 0x1d4e89 : 0xc0392b) : 0xb07d2b;
        const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(surfVecs), 72, 0.055, 10, false);
        dynamicGroup.add(new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ color: curveColor })));

        const shadowLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(floorVecs),
          new THREE.LineDashedMaterial({ color: curveColor, dashSize: 0.14, gapSize: 0.09 }),
        );
        shadowLine.computeLineDistances();
        dynamicGroup.add(shadowLine);
      });

      if (isZero) {
        const node = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 18, 18),
          new THREE.MeshBasicMaterial({ color: 0xb07d2b }),
        );
        node.position.set(0, 0.02, 0);
        dynamicGroup.add(node);
      }

      if (showGrads) {
        const gx = isZero ? 1.0 : Math.sqrt(Math.max(0.35, Math.abs(t) / 2)) * 1.15;
        const gy = isZero ? 0 : t / (2 * gx);
        if (Math.abs(gx) <= bound && Math.abs(gy) <= bound) {
          const uVal = saddleHeight(gx, gy);
          const { gradU, gradV } = z2Gradients(gx, gy);
          const gLen = Math.hypot(gradU.x, gradU.y) || 1;
          const step = 0.72;
          const uux = (gradU.x / gLen) * step;
          const uuy = (gradU.y / gLen) * step;
          const uvx = (gradV.x / gLen) * step;
          const uvy = (gradV.y / gLen) * step;

          const pSurf = new THREE.Vector3(gx, uVal * uScale + 0.05, -gy);
          const pFloor = new THREE.Vector3(gx, FLOOR_M4 + 0.04, -gy);

          const pin = new THREE.Mesh(
            new THREE.SphereGeometry(0.085, 14, 14),
            new THREE.MeshBasicMaterial({ color: 0x1a1917 }),
          );
          pin.position.copy(pSurf);
          dynamicGroup.add(pin);

          const dropLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([pSurf, pFloor]),
            new THREE.LineDashedMaterial({ color: 0x5e5a52, dashSize: 0.09, gapSize: 0.07 }),
          );
          dropLine.computeLineDistances();
          dynamicGroup.add(dropLine);

          const du = gradU.x * uux + gradU.y * uuy;
          const dirU3D = new THREE.Vector3(uux, du * uScale, -uuy);
          dynamicGroup.add(
            new THREE.ArrowHelper(dirU3D.clone().normalize(), pSurf, Math.min(1.05, dirU3D.length()), 0x1d4e89, 0.22, 0.12),
          );
          dynamicGroup.add(
            new THREE.ArrowHelper(new THREE.Vector3(uux, 0, -uuy).normalize(), pFloor, step, 0x1d4e89, 0.18, 0.1),
          );
          dynamicGroup.add(
            new THREE.ArrowHelper(new THREE.Vector3(uvx, 0, -uvy).normalize(), pFloor, step, 0x2d6a4f, 0.18, 0.1),
          );
        }
      }
    },
    [t, wireOnly, showGrads],
  );

  return (
    <ThreeFolioViewport
      initialCameraPos={[4.1, 3.2, 4.4]}
      onInitScene={onInitScene}
      onUpdateScene={onUpdateScene}
      depsKey={`${t.toFixed(3)}-${wireOnly}-${showGrads}`}
    >
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowGrads((g) => !g)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
            showGrads
              ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B]'
          }`}
        >
          Gradients ∇u ⊥ ∇v
        </button>
        <button
          type="button"
          onClick={() => setWireOnly((w) => !w)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs transition ${
            wireOnly
              ? 'border-[#B07D2B] bg-[#B07D2B] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#EFECE3]/95 text-[#5E5A52] hover:border-[#B07D2B]'
          }`}
        >
          Wireframe Only
        </button>
      </div>

      {Math.abs(t) < 0.04 && (
        <div className="pointer-events-none absolute left-1/2 top-14 z-10 -translate-x-1/2 rounded-[2px] border border-[#D8D2C5] border-l-[3px] border-l-[#1D4E89] bg-[#FCFBF7]/95 px-3 py-1 font-folio-mono text-xs font-semibold text-[#1A1917] shadow-xs">
          <span className="text-[#1D4E89]">u = +x²</span> meets{' '}
          <span className="text-[#C0392B]">u = −y²</span> at (0,0,0) — opposing curvatures (∇²u = 0)
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/95 px-3 py-1.5 font-folio-mono text-[11px] text-[#1A1917] shadow-xs">
        <span>Saddle u = x² − y² · 2xy = {t.toFixed(2)}</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#B07D2B]" />
          Level set
        </span>
        {showGrads && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#1D4E89]" />
              ∇u (tangent)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2D6A4F]" />
              ∇v (90° across)
            </span>
          </>
        )}
      </div>
    </ThreeFolioViewport>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mode 6 · Modulus Surface |z² + k| (Bowls vs. Saddles / Max Modulus)       */
/* -------------------------------------------------------------------------- */
export function FolioMode6ModulusSurface({ t }: { readonly t: number }) {
  const [sliceThroughZero, setSliceThroughZero] = useState(true);
  const [wireOnly, setWireOnly] = useState(false);

  const onInitScene = useCallback((ctx: ThreeFolioContext) => {
    const grid = new THREE.GridHelper(5.2, 12, 0xc8c0b0, 0xe4dec9);
    grid.position.y = 0;
    ctx.scene.add(grid);
  }, []);

  const onUpdateScene = useCallback(
    (ctx: ThreeFolioContext) => {
      const { dynamicGroup } = ctx;
      clearThreeGroup(dynamicGroup);

      const kShift = Math.max(0, Math.min(1.4, t));
      const maxR = 1.45;
      const hScale = 0.78;
      const modVal = (x: number, y: number) => Math.hypot(x * x - y * y + kShift, 2 * x * y);

      // Polar-ring mesh over circular disk |z| <= maxR
      const nr = 24;
      const nPhi = 64;
      const positions: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];

      const cPine = new THREE.Color(0x2d6a4f);
      const cBlue = new THREE.Color(0x1d4e89);
      const cBrass = new THREE.Color(0xb07d2b);
      const tmp = new THREE.Color();

      for (let ir = 0; ir <= nr; ir++) {
        const rr = (ir / nr) * maxR;
        for (let ip = 0; ip <= nPhi; ip++) {
          const phi = (ip / nPhi) * Math.PI * 2;
          const x = rr * Math.cos(phi);
          const y = rr * Math.sin(phi);
          const m = modVal(x, y);
          positions.push(x, m * hScale, -y);

          // Height color ramp: Pine in zero bowls -> Prussian Blue walls -> Brass high rim
          if (m < 0.75) {
            tmp.copy(cPine).lerp(cBlue, Math.min(1, m / 0.75));
          } else {
            tmp.copy(cBlue).lerp(cBrass, Math.min(1, (m - 0.75) / 2.2));
          }
          colors.push(tmp.r, tmp.g, tmp.b);
        }
      }

      const stride = nPhi + 1;
      for (let ir = 0; ir < nr; ir++) {
        for (let ip = 0; ip < nPhi; ip++) {
          const a = ir * stride + ip;
          const b = a + 1;
          const cIdx = a + stride;
          const d = cIdx + 1;
          indices.push(a, cIdx, b, b, cIdx, d);
        }
      }

      const surfGeo = new THREE.BufferGeometry();
      surfGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      surfGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      surfGeo.setIndex(indices);
      surfGeo.computeVertexNormals();

      if (!wireOnly) {
        dynamicGroup.add(
          new THREE.Mesh(
            surfGeo,
            new THREE.MeshPhongMaterial({
              vertexColors: true,
              transparent: true,
              opacity: 0.72,
              side: THREE.DoubleSide,
              shininess: 38,
            }),
          ),
        );
      }
      dynamicGroup.add(
        new THREE.Mesh(
          surfGeo,
          new THREE.MeshBasicMaterial({
            color: 0x5e5a52,
            wireframe: true,
            transparent: true,
            opacity: wireOnly ? 0.42 : 0.16,
          }),
        ),
      );

      // Circular floor boundary |z| = maxR and elevated outer rim tube
      const floorPts: THREE.Vector3[] = [];
      const rimPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 72; i++) {
        const phi = (i / 72) * Math.PI * 2;
        const x = maxR * Math.cos(phi);
        const y = maxR * Math.sin(phi);
        floorPts.push(new THREE.Vector3(x, 0.015, -y));
        rimPts.push(new THREE.Vector3(x, modVal(x, y) * hScale + 0.02, -y));
      }
      const floorCircle = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(floorPts),
        new THREE.LineDashedMaterial({ color: 0x1d4e89, dashSize: 0.12, gapSize: 0.08 }),
      );
      floorCircle.computeLineDistances();
      dynamicGroup.add(floorCircle);

      const rimTube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 96, 0.042, 8, true);
      dynamicGroup.add(new THREE.Mesh(rimTube, new THREE.MeshBasicMaterial({ color: 0x1d4e89 })));

      // Zero-bowl markers on floor y = 0 at z = ±i*sqrt(k)
      const zeroR = Math.sqrt(kShift);
      const zeroCoords = kShift > 0.02 ? [zeroR, -zeroR] : [0];
      zeroCoords.forEach((zy) => {
        const zNode = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 18, 18),
          new THREE.MeshBasicMaterial({ color: 0x2d6a4f }),
        );
        zNode.position.set(0, 0.05, -zy);
        dynamicGroup.add(zNode);
      });

      // Central saddle pass marker at (0, |f(0)| = k, 0) + drop line
      const centerY = kShift * hScale;
      const centerNode = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xb07d2b }),
      );
      centerNode.position.set(0, centerY + 0.03, 0);
      dynamicGroup.add(centerNode);

      if (centerY > 0.05) {
        const drop = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0.01, 0),
            new THREE.Vector3(0, centerY, 0),
          ]),
          new THREE.LineDashedMaterial({ color: 0xb07d2b, dashSize: 0.1, gapSize: 0.07 }),
        );
        drop.computeLineDistances();
        dynamicGroup.add(drop);
      }

      // Vermilion radial slice along θ = 90° (through zero bowl) or θ = 0° (steepest ridge)
      const sliceTheta = sliceThroughZero ? Math.PI / 2 : 0;
      const sliceSurf: THREE.Vector3[] = [];
      const sliceFloor: THREE.Vector3[] = [];
      for (let i = 0; i <= 48; i++) {
        const rr = (i / 48) * maxR;
        const x = rr * Math.cos(sliceTheta);
        const y = rr * Math.sin(sliceTheta);
        sliceSurf.push(new THREE.Vector3(x, modVal(x, y) * hScale + 0.035, -y));
        sliceFloor.push(new THREE.Vector3(x, 0.02, -y));
      }
      const sliceTube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sliceSurf), 64, 0.048, 8, false);
      dynamicGroup.add(new THREE.Mesh(sliceTube, new THREE.MeshBasicMaterial({ color: 0xc0392b })));

      const sliceShadow = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(sliceFloor),
        new THREE.LineDashedMaterial({ color: 0xc0392b, dashSize: 0.12, gapSize: 0.08 }),
      );
      sliceShadow.computeLineDistances();
      dynamicGroup.add(sliceShadow);

      const peakPt = sliceSurf[sliceSurf.length - 1];
      const peakNode = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 18, 18),
        new THREE.MeshBasicMaterial({ color: 0xc0392b }),
      );
      peakNode.position.copy(peakPt);
      dynamicGroup.add(peakNode);
    },
    [t, sliceThroughZero, wireOnly],
  );

  return (
    <ThreeFolioViewport
      initialCameraPos={[4.1, 3.2, 4.1]}
      onInitScene={onInitScene}
      onUpdateScene={onUpdateScene}
      depsKey={`${t.toFixed(3)}-${sliceThroughZero}-${wireOnly}`}
    >
      <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSliceThroughZero((s) => !s)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs font-semibold transition ${
            sliceThroughZero
              ? 'border-[#2D6A4F] bg-[#2D6A4F] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#FCFBF7]/95 text-[#1A1917] hover:border-[#1D4E89]'
          }`}
        >
          {sliceThroughZero ? 'Slice θ = 90° (Zero Bowl)' : 'Slice θ = 0° (Ridge Climb)'}
        </button>
        <button
          type="button"
          onClick={() => setWireOnly((w) => !w)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs font-semibold transition ${
            wireOnly
              ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#FCFBF7]/95 text-[#1A1917] hover:border-[#1D4E89]'
          }`}
        >
          {wireOnly ? 'Wireframe Only: ON' : 'Wireframe Only'}
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/95 px-3 py-1.5 font-folio-mono text-[11px] text-[#1A1917] shadow-xs">
        <span>Modulus |z² + {t.toFixed(2)}| on |z| ≤ 1.45</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#2D6A4F]" />
          Zero bowls (±i√k)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#B07D2B]" />
          Center saddle |f(0)|
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#C0392B]" />
          Radial slice → rim peak
        </span>
      </div>
    </ThreeFolioViewport>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mode 5 (3D View) · 3D Pólya Fluid Basin & Brass Paddlewheel               */
/* -------------------------------------------------------------------------- */
const POLYA_3D_LABELS: Record<PolyaFnId, string> = {
  z2: 'f(z) = z²',
  invZ: 'f(z) = 1/z (Faucet)',
  whirlpool: 'f(z) = −i/z (Whirlpool)',
};

interface Polya3DProps {
  readonly fnId: PolyaFnId;
  readonly onChangeFn: (id: PolyaFnId) => void;
  readonly onSwitchTo2D: () => void;
}

export function FolioMode5Polya3D({ fnId, onChangeFn, onSwitchTo2D }: Polya3DProps) {
  const [wheelNearOrigin, setWheelNearOrigin] = useState(false);
  const [loopEnclosesOrigin, setLoopEnclosesOrigin] = useState(false);
  const [showPotential, setShowPotential] = useState(true);

  const wheelPos = wheelNearOrigin ? { x: 0.08, y: 0.08 } : { x: 0.95, y: 0.7 };
  const loopCenter = loopEnclosesOrigin ? { x: 0.0, y: 0.0 } : { x: -1.05, y: -0.35 };
  const loopR = 0.72;

  // Live numerical physics (exact parity with 2D view)
  const metrics = useMemo(() => {
    const rawCurl =
      fnId === 'whirlpool' && Math.hypot(wheelPos.x, wheelPos.y) < 0.28
        ? 2.8
        : numericalCurl(fnId, wheelPos.x, wheelPos.y);
    const integ = numericalContourIntegral(fnId, loopCenter.x, loopCenter.y, loopR, 140);
    return {
      curl: Math.abs(rawCurl) < 1e-3 ? 0 : rawCurl,
      circ: Math.abs(integ.circulation) < 1e-3 ? 0 : integ.circulation,
      flux: Math.abs(integ.flux) < 1e-3 ? 0 : integ.flux,
    };
  }, [fnId, wheelPos.x, wheelPos.y, loopCenter.x, loopCenter.y]);

  const wheelGroupRef = useRef<THREE.Group | null>(null);
  const particleMeshRef = useRef<THREE.Points | null>(null);
  const particleDataRef = useRef<Array<{ x: number; y: number; age: number }>>([]);
  const spinRateRef = useRef(0);
  const fnIdRef = useRef<PolyaFnId>(fnId);
  spinRateRef.current = metrics.curl;
  fnIdRef.current = fnId;

  const onInitScene = useCallback((ctx: ThreeFolioContext) => {
    const grid = new THREE.GridHelper(5.4, 14, 0xc8c0b0, 0xe4dec9);
    grid.position.y = 0;
    ctx.scene.add(grid);

    // Subtle translucent water basin plane
    const basin = new THREE.Mesh(
      new THREE.CircleGeometry(2.55, 64),
      new THREE.MeshPhongMaterial({
        color: 0x1d4e89,
        transparent: true,
        opacity: 0.06,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    basin.rotation.x = -Math.PI / 2;
    basin.position.y = 0.005;
    ctx.scene.add(basin);
  }, []);

  const onUpdateScene = useCallback(
    (ctx: ThreeFolioContext) => {
      const { dynamicGroup } = ctx;
      clearThreeGroup(dynamicGroup);
      wheelGroupRef.current = null;
      particleMeshRef.current = null;

      // 1. 9x9 velocity field arrows on the 3D fluid floor
      const gridN = 9;
      const span = 2.0;
      for (let ix = 0; ix < gridN; ix++) {
        for (let iy = 0; iy < gridN; iy++) {
          const x = -span + (ix / (gridN - 1)) * (2 * span);
          const y = -span + (iy / (gridN - 1)) * (2 * span);
          if (fnId !== 'z2' && Math.hypot(x, y) < 0.36) continue;
          const { vx, vy } = polyaField(fnId, x, y);
          const mag = Math.hypot(vx, vy);
          if (mag < 1e-4) continue;
          const dir = new THREE.Vector3(vx / mag, 0, -vy / mag);
          const len = Math.min(0.38, 0.14 + 0.12 * Math.log1p(mag));
          const arrow = new THREE.ArrowHelper(
            dir,
            new THREE.Vector3(x, 0.04, -y),
            len,
            0x1d4e89,
            0.09,
            0.055,
          );
          dynamicGroup.add(arrow);
        }
      }

      // 2. Pole spire at origin for 1/z (Faucet) or -i/z (Whirlpool)
      if (fnId !== 'z2') {
        const poleColor = fnId === 'invZ' ? 0xc0392b : 0x2d6a4f;
        const spire = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 0.95, 20),
          new THREE.MeshPhongMaterial({
            color: poleColor,
            transparent: true,
            opacity: 0.78,
            shininess: 40,
          }),
        );
        spire.position.set(0, 0.48, 0);
        dynamicGroup.add(spire);

        const poleRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.24, 0.025, 10, 32),
          new THREE.MeshBasicMaterial({ color: poleColor }),
        );
        poleRing.rotation.x = Math.PI / 2;
        poleRing.position.set(0, 0.04, 0);
        dynamicGroup.add(poleRing);
      }

      // 2B. Translucent 3D Complex Potential Surface φ(x,y) = Re F(z)
      //  - z²        → Monkey Saddle φ = (x³ − 3xy²)/3
      //  - 1/z       → Logarithmic Funnel φ = ln(r)
      //  - −i/z      → Escher Spiral Staircase (Helicoid) φ = θ with 2π branch step
      const evalPotentialY = (x: number, y: number): number => {
        if (fnId === 'z2') {
          const phi = (x * x * x - 3 * x * y * y) / 3;
          return 0.88 + 0.22 * phi;
        }
        if (fnId === 'invZ') {
          const rr = Math.max(0.24, Math.hypot(x, y));
          return 0.98 + 0.52 * Math.log(rr);
        }
        // whirlpool: -i/z -> φ = atan2(y, x) ∈ (-π, π]
        const theta = Math.atan2(y, x);
        return 0.92 + 0.21 * theta;
      };

      if (showPotential) {
        const nr = 18;
        const nPhi = 64;
        const rMin = fnId === 'z2' ? 0 : 0.24;
        const rMax = 1.92;
        const positions: number[] = [];
        const colors: number[] = [];
        const indices: number[] = [];

        const cLow = new THREE.Color(0xc0392b);
        const cMid = new THREE.Color(0xefece3);
        const cHigh = new THREE.Color(0x1d4e89);
        const tmp = new THREE.Color();

        // Keep helicoid open across the branch seam θ = ±π so the 2π step is unmistakable
        const phiStart = fnId === 'whirlpool' ? -Math.PI + 0.03 : 0;
        const phiEnd = fnId === 'whirlpool' ? Math.PI - 0.03 : Math.PI * 2;

        for (let ir = 0; ir <= nr; ir++) {
          const rr = rMin + (ir / nr) * (rMax - rMin);
          for (let ip = 0; ip <= nPhi; ip++) {
            const ang = phiStart + (ip / nPhi) * (phiEnd - phiStart);
            const x = rr * Math.cos(ang);
            const y = rr * Math.sin(ang);
            const py = evalPotentialY(x, y);
            positions.push(x, py, -y);

            const norm = Math.max(-1, Math.min(1, (py - 0.92) / 0.68));
            if (norm < 0) tmp.copy(cMid).lerp(cLow, -norm);
            else tmp.copy(cMid).lerp(cHigh, norm);
            colors.push(tmp.r, tmp.g, tmp.b);
          }
        }

        const stride = nPhi + 1;
        for (let ir = 0; ir < nr; ir++) {
          for (let ip = 0; ip < nPhi; ip++) {
            const a = ir * stride + ip;
            const b = a + 1;
            const cIdx = a + stride;
            const d = cIdx + 1;
            indices.push(a, cIdx, b, b, cIdx, d);
          }
        }

        const potGeo = new THREE.BufferGeometry();
        potGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        potGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        potGeo.setIndex(indices);
        potGeo.computeVertexNormals();

        dynamicGroup.add(
          new THREE.Mesh(
            potGeo,
            new THREE.MeshPhongMaterial({
              vertexColors: true,
              transparent: true,
              opacity: 0.44,
              side: THREE.DoubleSide,
              depthWrite: false,
              shininess: 30,
            }),
          ),
        );
        dynamicGroup.add(
          new THREE.Mesh(
            potGeo,
            new THREE.MeshBasicMaterial({
              color: 0x5e5a52,
              wireframe: true,
              transparent: true,
              opacity: 0.14,
            }),
          ),
        );

        // Highlight the 2π branch step seam on the whirlpool helicoid
        if (fnId === 'whirlpool') {
          const seamLow = new THREE.Vector3(-rMax, evalPotentialY(-rMax, -0.02), 0.02);
          const seamHigh = new THREE.Vector3(-rMax, evalPotentialY(-rMax, 0.02), -0.02);
          const seamStep = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([seamLow, seamHigh]),
            new THREE.LineDashedMaterial({ color: 0xc0392b, dashSize: 0.1, gapSize: 0.06 }),
          );
          seamStep.computeLineDistances();
          dynamicGroup.add(seamStep);
        }
      }

      // 3. Raised 3D Brass Contour Loop C (lifted onto potential surface when visible) + dashed floor projection
      const encloses = fnId !== 'z2' && Math.hypot(loopCenter.x, loopCenter.y) < loopR;
      const loopColor = encloses ? 0xc0392b : 0xb07d2b;
      const isHelicoidJump = showPotential && fnId === 'whirlpool' && encloses;
      const loopPtsTop: THREE.Vector3[] = [];
      const loopPtsFloor: THREE.Vector3[] = [];
      const loopSegs = 64;
      for (let i = 0; i <= loopSegs; i++) {
        // Start from -π + eps when enclosing whirlpool so the curve traces one continuous flight up the staircase
        const a = isHelicoidJump
          ? -Math.PI + 0.03 + (i / loopSegs) * (Math.PI * 2 - 0.06)
          : (i / loopSegs) * Math.PI * 2;
        const lx = loopCenter.x + loopR * Math.cos(a);
        const ly = loopCenter.y + loopR * Math.sin(a);
        const topY = showPotential ? evalPotentialY(lx, ly) + 0.03 : 0.34;
        loopPtsTop.push(new THREE.Vector3(lx, topY, -ly));
        loopPtsFloor.push(new THREE.Vector3(lx, 0.025, -ly));
      }
      const loopTube = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(loopPtsTop, !isHelicoidJump),
        72,
        0.034,
        10,
        !isHelicoidJump,
      );
      dynamicGroup.add(new THREE.Mesh(loopTube, new THREE.MeshBasicMaterial({ color: loopColor })));

      // Vertical 2π height-gap riser when enclosing the whirlpool pole on the helicoid!
      if (isHelicoidJump) {
        const pStart = loopPtsTop[0];
        const pEnd = loopPtsTop[loopPtsTop.length - 1];
        const jumpTube = new THREE.TubeGeometry(
          new THREE.LineCurve3(pStart, pEnd),
          8,
          0.024,
          8,
          false,
        );
        dynamicGroup.add(new THREE.Mesh(jumpTube, new THREE.MeshBasicMaterial({ color: 0xc0392b })));
        for (const ep of [pStart, pEnd]) {
          const cap = new THREE.Mesh(
            new THREE.SphereGeometry(0.068, 14, 14),
            new THREE.MeshBasicMaterial({ color: 0xc0392b }),
          );
          cap.position.copy(ep);
          dynamicGroup.add(cap);
        }
      }

      const loopShadow = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(loopPtsFloor),
        new THREE.LineDashedMaterial({ color: loopColor, dashSize: 0.12, gapSize: 0.08 }),
      );
      loopShadow.computeLineDistances();
      dynamicGroup.add(loopShadow);

      // 4. Physical 3D Brass Paddlewheel (spindle + hub + 6 blades + crimson blade-#0 fin)
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(wheelPos.x, 0.26, -wheelPos.y);

      const brassMat = new THREE.MeshPhongMaterial({
        color: 0xb07d2b,
        shininess: 90,
        specular: 0xffe4a0,
      });
      const darkInkMat = new THREE.MeshPhongMaterial({ color: 0x1a1917, shininess: 40 });
      const crimsonMat = new THREE.MeshPhongMaterial({ color: 0xc0392b, shininess: 70 });

      // Central brass hub & vertical axle
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 24), brassMat);
      wheelGroup.add(hub);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.56, 16), darkInkMat);
      axle.position.y = 0.06;
      wheelGroup.add(axle);

      // 6 radial paddle blades dipped into the flow
      const bladeCount = 6;
      for (let i = 0; i < bladeCount; i++) {
        const ang = (i / bladeCount) * Math.PI * 2;
        const arm = new THREE.Group();
        arm.rotation.y = ang;

        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.035), brassMat);
        spoke.position.x = 0.18;
        arm.add(spoke);

        const paddle = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.22, 0.03),
          i === 0 ? crimsonMat : brassMat,
        );
        paddle.position.set(0.34, -0.02, 0);
        arm.add(paddle);

        wheelGroup.add(arm);
      }

      // Outer rim ring around the paddlewheel
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 10, 36), brassMat);
      rim.rotation.x = Math.PI / 2;
      wheelGroup.add(rim);

      dynamicGroup.add(wheelGroup);
      wheelGroupRef.current = wheelGroup;

      // Subtle wake ring on water surface directly beneath paddlewheel
      const wake = new THREE.Mesh(
        new THREE.RingGeometry(0.34, 0.41, 36),
        new THREE.MeshBasicMaterial({
          color: 0xb07d2b,
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
        }),
      );
      wake.rotation.x = -Math.PI / 2;
      wake.position.set(wheelPos.x, 0.02, -wheelPos.y);
      dynamicGroup.add(wake);

      // 5. Animated 3D fluid tracer particles
      const pCount = 140;
      const pData: Array<{ x: number; y: number; age: number }> = [];
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        const x = (Math.random() - 0.5) * 4.4;
        const y = (Math.random() - 0.5) * 4.4;
        pData.push({ x, y, age: Math.random() * 2.5 });
        pPos[i * 3] = x;
        pPos[i * 3 + 1] = 0.09;
        pPos[i * 3 + 2] = -y;
      }
      particleDataRef.current = pData;

      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pPoints = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({
          color: 0x1d4e89,
          size: 0.09,
          transparent: true,
          opacity: 0.85,
        }),
      );
      dynamicGroup.add(pPoints);
      particleMeshRef.current = pPoints;
    },
    [fnId, wheelPos.x, wheelPos.y, loopCenter.x, loopCenter.y, showPotential],
  );

  const onFrame = useCallback((_ctx: ThreeFolioContext, dt: number) => {
    // Spin the 3D brass paddlewheel at exact local curl(V)
    if (wheelGroupRef.current) {
      wheelGroupRef.current.rotation.y += spinRateRef.current * 0.9 * dt;
    }

    // Advect 3D fluid tracer particles along V = conj(f(z))
    const ptsMesh = particleMeshRef.current;
    const pData = particleDataRef.current;
    if (ptsMesh && pData.length > 0) {
      const attr = ptsMesh.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const curFn = fnIdRef.current;
      for (let i = 0; i < pData.length; i++) {
        const p = pData[i];
        const { vx, vy } = polyaField(curFn, p.x, p.y);
        const speed = Math.hypot(vx, vy);
        const cap = Math.min(2.6, speed);
        const step = speed > 1e-4 ? (cap / speed) * dt * 0.55 : 0;
        p.x += vx * step;
        p.y += vy * step;
        p.age += dt;
        if (
          p.age > 3.2 ||
          Math.abs(p.x) > 2.35 ||
          Math.abs(p.y) > 2.35 ||
          (curFn !== 'z2' && Math.hypot(p.x, p.y) < 0.16)
        ) {
          p.x = (Math.random() - 0.5) * 4.2;
          p.y = (Math.random() - 0.5) * 4.2;
          p.age = 0;
        }
        arr[i * 3] = p.x;
        arr[i * 3 + 1] = 0.09;
        arr[i * 3 + 2] = -p.y;
      }
      attr.needsUpdate = true;
    }
  }, []);

  return (
    <ThreeFolioViewport
      initialCameraPos={[3.8, 3.1, 4.0]}
      initialTarget={[0, 0.55, 0]}
      onInitScene={onInitScene}
      onUpdateScene={onUpdateScene}
      onFrame={onFrame}
      depsKey={`${fnId}-${wheelNearOrigin}-${loopEnclosesOrigin}-${showPotential}`}
    >
      {/* Top-left function & view controls */}
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onSwitchTo2D}
          className="cursor-pointer rounded-[2px] border border-[#B07D2B] bg-[#FCFBF7]/95 px-2.5 py-1 font-folio-mono text-xs font-semibold text-[#8A5E18] transition hover:bg-[#B07D2B] hover:text-[#FCFBF7]"
        >
          Switch to 2D Drag View
        </button>
        {(['z2', 'invZ', 'whirlpool'] as PolyaFnId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onChangeFn(id)}
            className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs font-semibold transition ${
              fnId === id
                ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
                : 'border-[#D8D2C5] bg-[#FCFBF7]/95 text-[#1A1917] hover:border-[#B07D2B]'
            }`}
          >
            {POLYA_3D_LABELS[id]}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setWheelNearOrigin((v) => !v)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs font-semibold transition ${
            wheelNearOrigin
              ? 'border-[#2D6A4F] bg-[#2D6A4F] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#FCFBF7]/95 text-[#1A1917] hover:border-[#2D6A4F]'
          }`}
        >
          {wheelNearOrigin ? 'Wheel: At Pole (0,0)' : 'Wheel: Offset (0.95, 0.7)'}
        </button>
        <button
          type="button"
          onClick={() => setLoopEnclosesOrigin((v) => !v)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs font-semibold transition ${
            loopEnclosesOrigin
              ? 'border-[#C0392B] bg-[#C0392B] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#FCFBF7]/95 text-[#1A1917] hover:border-[#C0392B]'
          }`}
        >
          {loopEnclosesOrigin ? 'Loop C: Encloses Origin' : 'Loop C: Outside Origin'}
        </button>
        <button
          type="button"
          onClick={() => setShowPotential((v) => !v)}
          className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-folio-mono text-xs font-semibold transition ${
            showPotential
              ? 'border-[#1D4E89] bg-[#1D4E89] text-[#FCFBF7]'
              : 'border-[#D8D2C5] bg-[#FCFBF7]/95 text-[#1A1917] hover:border-[#1D4E89]'
          }`}
        >
          {showPotential ? 'Potential φ: ON' : 'Potential φ: OFF'}
        </button>
      </div>

      {/* Right-side live physics readout (below Reset Camera) */}
      <div className="pointer-events-none absolute right-3 top-14 z-10 w-64 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/95 p-3 font-folio-mono text-xs text-[#1A1917] shadow-xs">
        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#B07D2B]">
          3D Pólya Flow Readout
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-[#5E5A52]">Paddlewheel Spin:</span>
          <span className={Math.abs(metrics.curl) > 0.05 ? 'font-bold text-[#C0392B]' : 'font-bold text-[#2D6A4F]'}>
            {metrics.curl.toFixed(2)} rad/s
          </span>
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-[#5E5A52]">Circulation ∮V·dr:</span>
          <span className="font-semibold">{metrics.circ.toFixed(2)}</span>
        </div>
        <div className="flex justify-between py-0.5">
          <span className="text-[#5E5A52]">Outward Flux ∮V·n ds:</span>
          <span className="font-semibold">{metrics.flux.toFixed(2)}</span>
        </div>
        <div className="mt-1.5 border-t border-[#D8D2C5] pt-1.5 font-semibold text-[#1D4E89]">
          ∮ f(z) dz = {metrics.circ.toFixed(2)} + {metrics.flux.toFixed(2)}i
        </div>
      </div>

      {/* Bottom-left legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]/95 px-3 py-1.5 font-folio-mono text-[11px] text-[#1A1917] shadow-xs">
        <span>
          {showPotential
            ? fnId === 'z2'
              ? 'Potential φ = ⅓(x³−3xy²) · Monkey Saddle'
              : fnId === 'invZ'
                ? 'Potential φ = ln r · Logarithmic Funnel'
                : 'Potential φ = θ · Spiral Staircase (2π step)'
            : '3D Pólya Basin · V = conj(f(z))'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#B07D2B]" />
          Brass paddlewheel (crimson blade = #0)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#1D4E89]" />
          Flow tracers &amp; arrows
        </span>
      </div>
    </ThreeFolioViewport>
  );
}
