import { useCallback, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, clearGroup } from '../components/ThreeViewport.tsx';
import type { ThreeSceneContext } from '../components/ThreeViewport.tsx';
import { levelSetBranches, saddleHeight, z2Gradients } from '../math/z2.ts';

interface Mode4OutputTomographyProps {
  t: number; // v in [-3.0, 3.0]
}

const FLOOR_Y = -2.1;

export function Mode4OutputTomography({ t }: Mode4OutputTomographyProps) {
  const [wireOnly, setWireOnly] = useState(false);
  const [showGrads, setShowGrads] = useState(true);

  const onInitScene = useCallback((ctx: ThreeSceneContext) => {
    const grid = new THREE.GridHelper(5.6, 12, 0x334155, 0x1e293b);
    grid.position.y = FLOOR_Y;
    ctx.scene.add(grid);
  }, []);

  const onUpdateScene = useCallback(
    (ctx: ThreeSceneContext) => {
      const { dynamicGroup } = ctx;
      clearGroup(dynamicGroup);

      const bound = 2.0;
      const segs = 36;
      const uScale = 0.42;

      // Translucent 3D saddle u = x^2 - y^2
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
              color: 0x38bdf8,
              transparent: true,
              opacity: 0.22,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          ),
        );
      }
      dynamicGroup.add(
        new THREE.Mesh(
          saddleGeo,
          new THREE.MeshBasicMaterial({
            color: 0x64748b,
            wireframe: true,
            transparent: true,
            opacity: 0.25,
          }),
        ),
      );

      // Glowing level-set curve 2xy = t riding on the saddle + dashed floor hyperbola shadow
      const isZero = Math.abs(t) < 0.04;
      const branches = levelSetBranches(t, bound, 76);

      branches.forEach((pts, idx) => {
        if (pts.length < 2) return;
        const surfVecs = pts.map((p) => new THREE.Vector3(p.x, p.u * uScale + 0.02, -p.y));
        const floorVecs = pts.map((p) => new THREE.Vector3(p.x, FLOOR_Y + 0.02, -p.y));

        const curveColor = isZero ? (idx === 0 ? 0x38bdf8 : 0xd96b43) : 0xd4a346;
        const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(surfVecs), 72, 0.052, 10, false);
        dynamicGroup.add(new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ color: curveColor })));

        const shadowGeo = new THREE.BufferGeometry().setFromPoints(floorVecs);
        const shadowLine = new THREE.Line(
          shadowGeo,
          new THREE.LineDashedMaterial({ color: curveColor, dashSize: 0.14, gapSize: 0.09 }),
        );
        shadowLine.computeLineDistances();
        dynamicGroup.add(shadowLine);
      });

      if (isZero) {
        const node = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 18, 18),
          new THREE.MeshBasicMaterial({ color: 0xd4a346 }),
        );
        node.position.set(0, 0.02, 0);
        dynamicGroup.add(node);
      }

      // 3D Uphill Gradient ∇u (tangent to 2xy = t ribbon!) ⊥ ∇v (normal across hyperbola!)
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
          const pFloor = new THREE.Vector3(gx, FLOOR_Y + 0.04, -gy);

          const pin = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 14, 14),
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

          // Cyan ∇u climbs steepest uphill right along the 2xy = t level-set ribbon
          const du = gradU.x * uux + gradU.y * uuy;
          const dirU3D = new THREE.Vector3(uux, du * uScale, -uuy);
          dynamicGroup.add(
            new THREE.ArrowHelper(dirU3D.clone().normalize(), pSurf, Math.min(1.05, dirU3D.length()), 0x38bdf8, 0.22, 0.12),
          );

          // Floor orthogonal pair: Cyan ∇u (tangent to hyperbola) ⊥ Sage ∇v (perpendicular across hyperbola)
          dynamicGroup.add(
            new THREE.ArrowHelper(new THREE.Vector3(uux, 0, -uuy).normalize(), pFloor, step, 0x38bdf8, 0.18, 0.1),
          );
          dynamicGroup.add(
            new THREE.ArrowHelper(new THREE.Vector3(uvx, 0, -uvy).normalize(), pFloor, step, 0x7fa070, 0.18, 0.1),
          );
        }
      }
    },
    [t, wireOnly, showGrads],
  );

  return (
    <ThreeViewport
      initialCameraPos={[4.1, 3.2, 4.4]}
      onInitScene={onInitScene}
      onUpdateScene={onUpdateScene}
      depsKey={`${t.toFixed(3)}-${wireOnly}-${showGrads}`}
    >
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowGrads((g) => !g)}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur transition ${
            showGrads
              ? 'border-sky-400/70 bg-sky-500/20 text-sky-200'
              : 'border-slate-700/80 bg-[#0D1426]/90 text-slate-300 hover:border-slate-500'
          }`}
        >
          Show Gradients ∇u ⊥ ∇v
        </button>
        <button
          type="button"
          onClick={() => setWireOnly((w) => !w)}
          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur transition ${
            wireOnly
              ? 'border-sky-400/70 bg-sky-500/20 text-sky-200'
              : 'border-slate-700/80 bg-[#0D1426]/90 text-slate-300 hover:border-slate-500'
          }`}
        >
          Wireframe Only
        </button>
      </div>

      {Math.abs(t) < 0.04 && (
        <div className="pointer-events-none absolute left-1/2 top-14 z-10 -translate-x-1/2 rounded-full border border-sky-400/50 bg-[#0D1426]/90 px-3.5 py-1 text-xs font-medium text-slate-200 backdrop-blur">
          <span className="text-sky-300">u = +x²</span> meets <span className="text-[#D96B43]">u = −y²</span> at (0,0,0) — opposing curvatures (∇²u = 0)
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-lg border border-slate-800/80 bg-[#0D1426]/85 px-2.5 py-1 text-[11px] text-slate-400 backdrop-blur">
        <span>Saddle: u = x² − y² · Glowing slice: 2xy = {t.toFixed(2)}</span>
        {showGrads && <span className="text-sky-300">Cyan ∇u hugs 2xy=t · Sage ∇v crosses at 90°</span>}
      </div>
    </ThreeViewport>
  );
}
