import { useCallback, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, clearGroup } from '../components/ThreeViewport.tsx';
import type { ThreeSceneContext } from '../components/ThreeViewport.tsx';
import {
  coolWarmColor,
  harmonicGradients,
  harmonicSlice,
  inputOutputTurn,
  zeroLevelLines,
} from '../math/z2.ts';

interface Mode2RigidRotationProps {
  t: number; // alpha in [0, 2*pi]
}

const FLOOR_Y = -1.85;

export function Mode2RigidRotation({ t }: Mode2RigidRotationProps) {
  const [ioTurn, setIoTurn] = useState(false);
  const [showGrads, setShowGrads] = useState(true);

  const onInitScene = useCallback((ctx: ThreeSceneContext) => {
    const grid = new THREE.GridHelper(5.4, 12, 0x334155, 0x1e293b);
    grid.position.y = FLOOR_Y;
    ctx.scene.add(grid);
  }, []);

  const onUpdateScene = useCallback(
    (ctx: ThreeSceneContext) => {
      const { dynamicGroup } = ctx;
      clearGroup(dynamicGroup);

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
            const [r, g, b] = coolWarmColor(c4, 4.5);
            colors.push(r, g, b);
          } else {
            const { px, py, pz, v } = inputOutputTurn(x, y, t);
            positions.push(px * 0.68, pz * 0.42, -py * 0.85);
            const [r, g, b] = coolWarmColor(v, 4.5);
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

      const mat = new THREE.MeshPhongMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        shininess: 40,
        transparent: true,
        opacity: 0.92,
      });
      dynamicGroup.add(new THREE.Mesh(geo, mat));

      // Subtle dark wireframe overlay for curvature legibility
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x060913,
        wireframe: true,
        transparent: true,
        opacity: 0.18,
      });
      dynamicGroup.add(new THREE.Mesh(geo, wireMat));

      // Crisp amber zero-level lines h = 0 on floor & surface
      if (!ioTurn) {
        const rays = zeroLevelLines(t, span);
        for (const [p0, p1] of rays) {
          const floorGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(p0.x, FLOOR_Y + 0.02, -p0.y),
            new THREE.Vector3(p1.x, FLOOR_Y + 0.02, -p1.y),
          ]);
          dynamicGroup.add(
            new THREE.Line(floorGeo, new THREE.LineBasicMaterial({ color: 0xd4a346 })),
          );

          const surfGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(p0.x, 0.02, -p0.y),
            new THREE.Vector3(p1.x, 0.02, -p1.y),
          ]);
          dynamicGroup.add(
            new THREE.Line(surfGeo, new THREE.LineBasicMaterial({ color: 0xd4a346, transparent: true, opacity: 0.7 })),
          );
        }

        // 3D Uphill Gradient ∇h on surface + orthogonal floor frame (∇h ⊥ ∇c4)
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
          const pFloor = new THREE.Vector3(px, FLOOR_Y + 0.04, -py);

          // Pin + drop line
          const pin = new THREE.Mesh(
            new THREE.SphereGeometry(0.075, 14, 14),
            new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
          );
          pin.position.copy(pSurf);
          dynamicGroup.add(pin);

          const dropGeo = new THREE.BufferGeometry().setFromPoints([pSurf, pFloor]);
          const dropLine = new THREE.Line(
            dropGeo,
            new THREE.LineDashedMaterial({ color: 0x94a3b8, dashSize: 0.09, gapSize: 0.07 }),
          );
          dropLine.computeLineDistances();
          dynamicGroup.add(dropLine);

          // 3D tangent uphill arrow ∇h riding along the surface
          const dh = gradH.x * uhx + gradH.y * uhy;
          const surfDir = new THREE.Vector3(uhx, dh * 0.34, -uhy);
          const surfLen = surfDir.length();
          dynamicGroup.add(
            new THREE.ArrowHelper(surfDir.clone().normalize(), pSurf, Math.min(1.05, surfLen), 0x38bdf8, 0.22, 0.12),
          );

          // Floor orthogonal gradient pair: cyan ∇h ⊥ sage ∇c4
          const floorHDir = new THREE.Vector3(uhx, 0, -uhy);
          const floorCDir = new THREE.Vector3(ucx, 0, -ucy);
          dynamicGroup.add(
            new THREE.ArrowHelper(floorHDir.clone().normalize(), pFloor, step, 0x38bdf8, 0.18, 0.1),
          );
          dynamicGroup.add(
            new THREE.ArrowHelper(floorCDir.clone().normalize(), pFloor, step, 0x7fa070, 0.18, 0.1),
          );
        }
      }
    },
    [t, ioTurn, showGrads],
  );

  return (
    <ThreeViewport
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
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur transition ${
            showGrads && !ioTurn
              ? 'border-sky-400/70 bg-sky-500/20 text-sky-200'
              : 'border-slate-700/80 bg-[#0D1426]/90 text-slate-300 hover:border-slate-500 disabled:opacity-40'
          }`}
        >
          Show Gradients ∇h ⊥ ∇c
        </button>
        <button
          type="button"
          onClick={() => setIoTurn((v) => !v)}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur transition ${
            ioTurn
              ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
              : 'border-slate-700/80 bg-[#0D1426]/90 text-slate-300 hover:border-slate-500'
          }`}
        >
          Input–Output 4D Turn
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-lg border border-slate-800/80 bg-[#0D1426]/85 px-2.5 py-1 text-[11px] text-slate-400 backdrop-blur">
        <span>{ioTurn ? '4th coord color: v = 2xy' : 'Color = hidden 4th coord c(x,y,t)'}</span>
        {!ioTurn && showGrads && (
          <span className="text-sky-300">Cyan ∇h (uphill) ⊥ Sage ∇c (90.0° locked)</span>
        )}
        {!ioTurn && <span className="text-amber-300">Amber floor: h = 0</span>}
      </div>
    </ThreeViewport>
  );
}
