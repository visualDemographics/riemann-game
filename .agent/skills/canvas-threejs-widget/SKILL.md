---
name: canvas-threejs-widget
description: Standards for 2D Canvas and Three.js interactive math widgets, including DPR clamping, ResizeObserver, coordinate transforms, 60fps loop discipline, and GPU/GSAP disposal.
---

# Canvas & Three.js Widget Standards

## Coordinate & Sizing Discipline
- Use `ResizeObserver` on the widget container to adapt canvas dimensions dynamically without layout clipping across `1280x800`, `1440x900`, and `1920x1080`.
- Clamp `devicePixelRatio` to `Math.min(window.devicePixelRatio || 1, 2)` for both 2D Canvas backing stores and `THREE.WebGLRenderer.setPixelRatio(...)`.
- Define explicit, pure world $\leftrightarrow$ screen coordinate transform helpers so mouse/pointer interactions map accurately to complex plane coordinates $z = x + iy$ or $s = \sigma + it$.
- **Hybrid `<MathViewport>` Overlay:** Render high-frequency geometry on `<canvas>` and place a `pointer-events-none` HTML/KaTeX label layer (plus keyboard-accessible drag handles) on top using the exact same `worldToScreen(x, y)` transform—avoid `ctx.fillText()` for mathematical formulas.

## Performance, Rendering & Cleanup
- Target $\ge 60\text{ fps}$ interactive scrubbing; prefer render-on-demand when static or cleanly managed `requestAnimationFrame` loops when animating.
- **No Per-Pixel JS Zeta Loops:** For 2D scalar/phase fields (e.g., modulus heatmaps or X-rays), evaluate on a coarse offscreen buffer (e.g., `120x80`) upscaled via `ctx.drawImage`, or use a WebGL fragment shader.
- **React Re-Render Decoupling:** Keep 60fps slider scrub state inside widget refs / `requestAnimationFrame` loops rather than triggering top-level React tree re-renders; wrap static `KatexBlock` components in `React.memo`.
- **Animation Ownership:** Use Tailwind CSS for UI chrome (drawers/modals) and GSAP (`gsap.context()`) strictly for choreographed mathematical parameter tweens (e.g., `{ fold: 0 } -> { fold: 1 }`). Never tween Canvas container `width`/`height` (avoids `ResizeObserver` thrashing).
- Always consume pure mathematical evaluators from `src/math/` — zero inline physics or math approximations in widgets.
- For 3D scenes (Act I), use `OrbitControls` from `three/addons/controls/OrbitControls.js` and isolate heavy Three.js acts with `React.lazy` (plus `manualChunks` in `vite.config.ts`).
- On unmount, strictly clean up all resources:
  - `cancelAnimationFrame(rafId)`
  - `resizeObserver.disconnect()`
  - `gsap.context(() => { ... }).revert()` / `.kill()`
  - Three.js: traverse scene and call `.dispose()` on every `BufferGeometry`, `Material`, `Texture`, `controls.dispose()`, and `renderer.dispose()`.
