import { useCallback, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw } from 'lucide-react';

export interface ThreeFolioContext {
  scene: THREE.Scene;
  dynamicGroup: THREE.Group;
  camera: THREE.PerspectiveCamera;
}

interface ThreeFolioViewportProps {
  readonly initialCameraPos: [number, number, number];
  readonly initialTarget?: [number, number, number];
  readonly onInitScene: (ctx: ThreeFolioContext) => void;
  readonly onUpdateScene: (ctx: ThreeFolioContext) => void;
  readonly onFrame?: (ctx: ThreeFolioContext, dt: number) => void;
  readonly depsKey: string;
  readonly children?: ReactNode;
}

export function disposeThreeTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      mat.dispose();
    }
  });
}

export function clearThreeGroup(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    disposeThreeTree(child);
    group.remove(child);
  }
}

export function ThreeFolioViewport({
  initialCameraPos,
  initialTarget = [0, 0, 0],
  onInitScene,
  onUpdateScene,
  onFrame,
  depsKey,
  children,
}: ThreeFolioViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ctxRef = useRef<{
    ctx: ThreeFolioContext;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
  } | null>(null);

  const onInitRef = useRef(onInitScene);
  onInitRef.current = onInitScene;
  const onUpdateRef = useRef(onUpdateScene);
  onUpdateRef.current = onUpdateScene;
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#FCFBF7');

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(initialCameraPos[0], initialCameraPos[1], initialCameraPos[2]);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(initialTarget[0], initialTarget[1], initialTarget[2]);
    controls.update();

    const ambient = new THREE.AmbientLight(0xffffff, 0.92);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.72);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    const ctx: ThreeFolioContext = { scene, dynamicGroup, camera };
    ctxRef.current = { ctx, controls, renderer };

    onInitRef.current(ctx);
    onUpdateRef.current(ctx);

    let rafId = 0;
    let lastTime = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;
      if (onFrameRef.current) {
        onFrameRef.current(ctx, dt);
      }
      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      disposeThreeTree(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      ctxRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ctxRef.current) return;
    onUpdateRef.current(ctxRef.current.ctx);
  }, [depsKey]);

  const resetCamera = useCallback(() => {
    if (!ctxRef.current) return;
    const { ctx, controls } = ctxRef.current;
    ctx.camera.position.set(initialCameraPos[0], initialCameraPos[1], initialCameraPos[2]);
    controls.target.set(initialTarget[0], initialTarget[1], initialTarget[2]);
    controls.update();
  }, [initialCameraPos, initialTarget]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7]">
      <div ref={containerRef} className="h-full w-full" />
      <button
        type="button"
        onClick={resetCamera}
        className="absolute right-3 top-3 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#EFECE3]/95 px-2.5 py-1 font-folio-mono text-xs text-[#1A1917] transition hover:border-[#B07D2B]"
      >
        <RotateCcw className="h-3.5 w-3.5 text-[#5E5A52]" />
        Reset Camera
      </button>
      {children}
    </div>
  );
}
