import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { KatexBlock } from '../../components/KatexBlock.tsx';

type SurfaceMode = 'harmonic' | 'modulus';

export function ModulusSaddle3DWidget({
  onDisposed,
}: {
  readonly onDisposed?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [surfaceMode, setSurfaceMode] = useState<SurfaceMode>('harmonic');
  const [cParam, setCParam] = useState(-0.6);

  const modeRef = useRef<SurfaceMode>(surfaceMode);
  const cRef = useRef<number>(cParam);
  const onDisposedRef = useRef(onDisposed);
  modeRef.current = surfaceMode;
  cRef.current = cParam;
  onDisposedRef.current = onDisposed;

  const updateSurfaceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfcfbf7);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(3.2, 2.7, 3.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.25, 0);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.78);
    const dir = new THREE.DirectionalLight(0xffffff, 0.65);
    dir.position.set(4, 6, 3);
    scene.add(ambient, dir);

    // Sea-level reference grid at y = 0
    const gridHelper = new THREE.GridHelper(3.2, 16, 0xb07d2b, 0xd8d2c5);
    scene.add(gridHelper);

    // 48x48 vertex-colored surface mesh
    const segs = 48;
    const span = 3.0;
    const geometry = new THREE.PlaneGeometry(span, span, segs, segs);
    geometry.rotateX(-Math.PI / 2);

    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const count = posAttr.count;
    const colors = new Float32Array(count * 3);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.55,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Two zero-stake spheres for |z^2 + c| = 0
    const stakeGeom = new THREE.SphereGeometry(0.065, 16, 16);
    const stakeMat = new THREE.MeshBasicMaterial({ color: 0xc0392b });
    const stake1 = new THREE.Mesh(stakeGeom, stakeMat);
    const stake2 = new THREE.Mesh(stakeGeom, stakeMat);
    scene.add(stake1, stake2);

    const updateSurface = () => {
      const mode = modeRef.current;
      const cVal = cRef.current;
      const colorAttr = geometry.attributes.color as THREE.BufferAttribute;

      for (let i = 0; i < count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const re = x * x - z * z + cVal;
        const im = 2 * x * z;
        const rawVal = mode === 'harmonic' ? re : Math.hypot(re, im);
        const h = Math.max(-1.6, Math.min(2.2, rawVal * 0.55));
        posAttr.setY(i, h);

        if (mode === 'harmonic') {
          // Prussian Blue (negative) -> Paper -> Brass (positive)
          const t = Math.max(-1, Math.min(1, h / 1.2));
          if (t >= 0) {
            colorAttr.setXYZ(i, 0.92 - 0.23 * t, 0.89 - 0.4 * t, 0.82 - 0.65 * t);
          } else {
            const u = -t;
            colorAttr.setXYZ(i, 0.92 - 0.8 * u, 0.89 - 0.58 * u, 0.82 - 0.28 * u);
          }
        } else {
          // Sea-level zeros in Vermilion-tinted brass -> Prussian Blue height
          const t = Math.max(0, Math.min(1, h / 1.5));
          colorAttr.setXYZ(
            i,
            0.75 - 0.63 * t,
            0.24 + 0.07 * t,
            0.18 + 0.36 * t,
          );
        }
      }

      posAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;
      geometry.computeVertexNormals();

      // Update zero stakes z^2 = -c
      if (cVal <= 0) {
        const r = Math.sqrt(-cVal);
        stake1.position.set(r, 0.02, 0);
        stake2.position.set(-r, 0.02, 0);
      } else {
        const r = Math.sqrt(cVal);
        stake1.position.set(0, 0.02, r);
        stake2.position.set(0, 0.02, -r);
      }
      const showStakes = mode === 'modulus';
      stake1.visible = showStakes;
      stake2.visible = showStakes;
    };

    updateSurfaceRef.current = updateSurface;
    updateSurface();

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    updateSize();

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      gridHelper.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      onDisposedRef.current?.();
    };
  }, []);

  useEffect(() => {
    updateSurfaceRef.current?.();
  }, [surfaceMode, cParam]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex border border-[#D8D2C5] bg-[#EFECE3] p-0.5 rounded-[2px]">
          <button
            type="button"
            onClick={() => setSurfaceMode('harmonic')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              surfaceMode === 'harmonic'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Harmonic <KatexBlock tex="\operatorname{Re}(z^2 + c)" /> (<KatexBlock tex="\nabla^2 u = 0" />)
          </button>
          <button
            type="button"
            onClick={() => setSurfaceMode('modulus')}
            className={`px-3 py-1 text-xs font-medium rounded-[2px] cursor-pointer ${
              surfaceMode === 'modulus'
                ? 'bg-[#FCFBF7] text-[#1D4E89] border border-[#D8D2C5]'
                : 'text-[#5E5A52]'
            }`}
          >
            Modulus Tent <KatexBlock tex="|z^2 + c|" />
          </button>
        </div>

        <span className="font-folio-mono text-xs text-[#5E5A52]">
          {surfaceMode === 'harmonic'
            ? 'True harmonic saddle: zero peaks, zero valleys'
            : 'Zero stakes touch sea level |f(z)| = 0'}
        </span>
      </div>

      <div
        ref={containerRef}
        className="h-[340px] w-full overflow-hidden border border-[#D8D2C5] bg-[#FCFBF7] rounded-[2px]"
      />

      <label className="flex flex-col gap-1 text-xs text-[#5E5A52]">
        <span className="flex justify-between">
          <span>Constant Shift <KatexBlock tex="c" /></span>
          <span className="font-folio-mono text-[#1A1917]">{cParam.toFixed(2)}</span>
        </span>
        <input
          type="range"
          min={-1.4}
          max={1.4}
          step={0.05}
          value={cParam}
          onChange={(e) => setCParam(parseFloat(e.target.value))}
          className="accent-[#1D4E89]"
        />
      </label>
    </div>
  );
}
