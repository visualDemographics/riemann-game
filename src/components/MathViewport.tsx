import { type ReactNode, useEffect, useRef, useState } from 'react';

export interface ViewportBounds {
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
}

export interface ViewportSize {
  readonly width: number;
  readonly height: number;
}

export function worldToScreen(
  wx: number,
  wy: number,
  width: number,
  height: number,
  bounds: ViewportBounds,
): { sx: number; sy: number } {
  const sx = ((wx - bounds.xMin) / (bounds.xMax - bounds.xMin)) * width;
  const sy = height - ((wy - bounds.yMin) / (bounds.yMax - bounds.yMin)) * height;
  return { sx, sy };
}

export function screenToWorld(
  sx: number,
  sy: number,
  width: number,
  height: number,
  bounds: ViewportBounds,
): { wx: number; wy: number } {
  const wx = bounds.xMin + (sx / width) * (bounds.xMax - bounds.xMin);
  const wy = bounds.yMin + ((height - sy) / height) * (bounds.yMax - bounds.yMin);
  return { wx, wy };
}

interface MathViewportProps {
  readonly onDraw: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    dpr: number,
  ) => void;
  readonly drawVersion?: number | string;
  readonly className?: string;
  readonly overlay?: (size: ViewportSize) => ReactNode;
  readonly ariaLabel?: string;
}

/**
 * DPR-clamped (<= 2) ResizeObserver 2D Canvas plate with a pointer-events-none
 * HTML/KaTeX overlay slot for crisp mathematical annotations.
 */
export function MathViewport({
  onDraw,
  drawVersion = 0,
  className = 'h-[340px]',
  overlay,
  ariaLabel = 'Interactive mathematical diagram',
}: MathViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onDrawRef = useRef(onDraw);
  onDrawRef.current = onDraw;

  const [size, setSize] = useState<ViewportSize>({ width: 640, height: 340 });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const render = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      onDrawRef.current(ctx, width, height, dpr);
      setSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    };

    const observer = new ResizeObserver(render);
    observer.observe(container);
    render();

    return () => {
      observer.disconnect();
    };
  }, [drawVersion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden border border-[#D8D2C5] bg-[#FCFBF7] rounded-[2px] ${className}`}
    >
      <canvas ref={canvasRef} aria-label={ariaLabel} className="block h-full w-full" />
      {overlay && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {overlay(size)}
        </div>
      )}
    </div>
  );
}
