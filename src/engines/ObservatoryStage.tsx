import { type ReactNode, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useSceneAnimations } from '../scene/useSceneAnimations.ts';
import type { ParsedSceneSpec } from '../scene/types.ts';

interface ObservatoryStageProps {
  readonly engineId: string;
  readonly spec: ParsedSceneSpec;
  readonly stepIndex: number;
  readonly inspectorOpen: boolean;
  readonly hudHeader: string;
  readonly hudBadge: string;
  readonly hudFooter: string;
  readonly topology: ReactNode;
  readonly flows: ReactNode;
  readonly annotations: ReactNode;
}

export function ObservatoryStage({
  engineId,
  spec,
  stepIndex,
  inspectorOpen,
  hudHeader,
  hudBadge,
  hudFooter,
  topology,
  flows,
  annotations,
}: ObservatoryStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useSceneAnimations(svgRef, spec, stepIndex);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setClearColor(0xfcfbf7, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 100);
    camera.position.set(0, 0, 12);

    const ambient = new THREE.AmbientLight(0x5e5a52, 0.7);
    scene.add(ambient);
    const keyLight = new THREE.PointLight(0x1d4e89, 1.4, 30);
    keyLight.position.set(5, 4, 8);
    scene.add(keyLight);
    const brassLight = new THREE.PointLight(0xb07d2b, 1.1, 30);
    brassLight.position.set(-5, -3, 6);
    scene.add(brassLight);

    const ringGeo = new THREE.TorusGeometry(4.2, 0.016, 16, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd8d2c5,
      transparent: true,
      opacity: 0.45,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    scene.add(ringMesh);

    const innerGeo = new THREE.TorusGeometry(2.4, 0.012, 12, 72);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x1d4e89,
      transparent: true,
      opacity: 0.14,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerMesh);

    const updateSize = () => {
      if (!renderer || !container) return;
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    return () => {
      ro.disconnect();
      ringGeo.dispose();
      ringMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      renderer?.dispose();
    };
  }, [spec.title, stepIndex]);

  const handleInspectClick = (id: string) => {
    setCopiedId(id);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(id).catch(() => undefined);
    }
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1400);
  };

  return (
    <div
      ref={containerRef}
      className="relative aspect-video w-full overflow-hidden bg-[#FCFBF7]"
      data-engine={engineId}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      <svg
        ref={svgRef}
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid meet"
        className="relative z-10 h-full w-full select-none"
        role="img"
        aria-label={spec.title}
      >
        <defs>
          <marker
            id="arrow-blue"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4E89" />
          </marker>
          <marker
            id="arrow-red"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#C0392B" />
          </marker>
          <marker
            id="arrow-brass"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#B07D2B" />
          </marker>
          <marker
            id="arrow-pine"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#2D6A4F" />
          </marker>
        </defs>

        <g id="layer-topology">
          <g data-id="hud-header">
            <rect
              x="60"
              y="28"
              width="860"
              height="62"
              rx="3"
              fill="#EFECE3"
              fillOpacity="0.92"
              stroke="#D8D2C5"
              strokeWidth="2"
            />
          </g>
          <g data-id="hud-badge">
            <rect
              x="1450"
              y="28"
              width="410"
              height="56"
              rx="3"
              fill="#EFECE3"
              fillOpacity="0.92"
              stroke="#B07D2B"
              strokeOpacity="0.65"
              strokeWidth="2"
            />
          </g>
          <g data-id="hud-footer">
            <rect
              x="60"
              y="982"
              width="1800"
              height="64"
              rx="3"
              fill="#EFECE3"
              fillOpacity="0.92"
              stroke="#D8D2C5"
              strokeWidth="2"
            />
          </g>
          {topology}
        </g>

        <g id="layer-flows">{flows}</g>

        <g id="layer-annotations" className="font-folio-mono">
          <text
            data-owner="hud-header"
            x="84"
            y="66"
            fill="#1A1917"
            fontSize="21"
            fontWeight="700"
          >
            {hudHeader}
          </text>
          <text
            data-owner="hud-badge"
            x="1474"
            y="62"
            fill="#B07D2B"
            fontSize="16"
            fontWeight="600"
          >
            {hudBadge}
          </text>
          <text data-owner="hud-footer" x="84" y="1020" fill="#5E5A52" fontSize="18">
            {hudFooter}
          </text>
          {annotations}
        </g>

        {inspectorOpen && (
          <g id="layer-inspector" className="font-folio-mono">
            {spec.objects.map((obj) => {
              const isHover = hoveredId === obj.id;
              return (
                <g
                  key={obj.id}
                  onMouseEnter={() => setHoveredId(obj.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleInspectClick(obj.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={obj.bbox.x}
                    y={obj.bbox.y}
                    width={obj.bbox.w}
                    height={obj.bbox.h}
                    fill={isHover ? '#1D4E89' : '#B07D2B'}
                    fillOpacity={isHover ? 0.14 : 0.05}
                    stroke={isHover ? '#1D4E89' : '#B07D2B'}
                    strokeWidth={isHover ? 3 : 1.5}
                    strokeDasharray="6 4"
                  />
                  <rect
                    x={obj.bbox.x}
                    y={Math.max(4, obj.bbox.y - 26)}
                    width={obj.id.length * 11 + 22}
                    height="24"
                    rx="2"
                    fill="#FCFBF7"
                    stroke={isHover ? '#1D4E89' : '#B07D2B'}
                    strokeWidth="1"
                  />
                  <text
                    x={obj.bbox.x + 10}
                    y={Math.max(20, obj.bbox.y - 9)}
                    fill={isHover ? '#1D4E89' : '#B07D2B'}
                    fontSize="14"
                    fontWeight="700"
                  >
                    {copiedId === obj.id ? `COPIED: ${obj.id}` : obj.id}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
}
