import { useCallback, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw } from 'lucide-react';

export interface ThreeSceneContext {
  scene: THREE.Scene;
  dynamicGroup: THREE.Group;
  camera: THREE.PerspectiveCamera;
}

interface ThreeViewportProps {
  initialCameraPos: [number, number, number];
  initialTarget?: [number, number, number];
  onInitScene: (ctx: ThreeSceneContext) => void;
  onUpdateScene: (ctx: ThreeSceneContext) => void;
  depsKey: string;
  children?: ReactNode;
}

export function disposeObjectTree(root: THREE.Object3D): void {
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

export function clearGroup(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    disposeObjectTree(child);
    group.remove(child);
  }
}

export function ThreeViewport({
  initialCameraPos,
  initialTarget = [0, 0, 0],
  onInitScene,
  onUpdateScene,
  depsKey,
  children,
}: ThreeViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ctxRef = useRef<{
    ctx: ThreeSceneContext;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
  } | null>(null);

  const onInitRef = useRef(onInitScene);
  onInitRef.current = onInitScene;
  const onUpdateRef = useRef(onUpdateScene);
  onUpdateRef.current = onUpdateScene;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060913');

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

    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    const ctx: ThreeSceneContext = { scene, dynamicGroup, camera };
    ctxRef.current = { ctx, controls, renderer };

    onInitRef.current(ctx);
    onUpdateRef.current(ctx);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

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
      disposeObjectTree(scene);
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
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-slate-800/80 bg-[#060913]">
      <div ref={containerRef} className="h-full w-full" />
      <button
        type="button"
        onClick={resetCamera}
        className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0D1426]/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur transition hover:border-sky-400/60 hover:text-sky-300"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset Camera
      </button>
      {children}
    </div>
  );
}
