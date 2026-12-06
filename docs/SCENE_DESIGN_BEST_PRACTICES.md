# Digital & Classical Scene Design Best Practices

A practical reference synthesizing **classical scene design (mise-en-scène, staging, blocking, cinematography, visual hierarchy)** and **digital interactive storytelling (progressive disclosure, bidirectional state machines, SVG scene graphs, accessibility)**—mapped directly to the Markdown Scene Specs in `docs/scenes/scene_*.md`.

---

## Part I — Classical Scene Design, Staging & Cinematography

### 1. *Mise-en-Scène* (Environment & Depth Layers)
Every frame should establish **where the viewer is** and **what is at stake** before a single word of narration is read.
- **Three-Plane Depth Separation**: Avoid flat frames where every element competes at 100% brightness. Separate every beat into:
  - **Foreground (`Show: 1.0`)**: The active focal object(s) and their bound labels (`data-owner`).
  - **Midground (`Dim: 0.18`)**: Spatial context (adjacent sectors, orbits, or prior steps) kept softly visible so the viewer never loses geographic orientation.
  - **Off-stage (`Hide: 0.0`)**: Future reveals not yet introduced, plus outer HUD banners (`@hud`) when the camera is zoomed in.
- **Intentional Palette & Motif**: Reserve high-contrast accent colors (terracotta for Sector R / market exclusion, sage for Sector D / biophysical bounds, brass for controller signals) strictly for active focal elements.

### 2. Staging (Spatial Arrangement & Power Dynamics)
Staging arranges elements inside the frame to communicate relationships visually:
- **Spatialize Tension**: Side-by-side symmetry (Sector D left vs. Sector R right) cues structural comparison; concentric rings (`L1–L5` / `S1–S5`) cue nested control hierarchy; vertical placement (top equity vault vs. bottom ecological reservoir) cues causal dependency.
- **Avoid the "Flat Line" Trap**: Do not reveal 6 equal cards simultaneously when only 1 or 2 carry the causal turning point. Isolate the focal node first, then widen the frame.

### 3. Blocking (Choreography of Movement & Reveal/Conceal)
In classical directing, blocking is **motivation-driven movement**—every cross, reveal, or camera push happens because of a psychological or causal shift.
- **Reveal and Conceal**: Never dump the entire diagram on Step 1. Hide downstream flows and future outcomes (`Hide`), introduce them only when their causal driver fires, and dim completed context (`Dim`) when pivoting to the next mechanism.
- **180° Spatial Continuity**: Keep fixed objects in consistent screen regions across steps (`Dim` instead of `Hide` for neighboring anchors during zoomed steps) so the audience always knows *where* the zoomed panel sits inside the whole system.

### 4. Cinematography (Framing, Scale & Camera Pulse)
- **Wide vs. Tight Framing**:
  - **Tight (`fit(target, pad=70..90)`)**: Compresses space and forces intimacy on a single equation, bottleneck, or agent row.
  - **Wide (`full` -> `0 0 1920 1080`)**: Establishes the whole system at the start or synthesizes the full causal loop at the end.
- **Frustum Hygiene**: Never let a tight camera crop slice half-way through a top-right HUD pill or bottom question bar. Put `@hud` in `Hide` whenever `Camera` uses `fit(...)`, and restore `@hud` (`Show: *`) on `Camera: full`.

### 5. Visual Hierarchy (*Chiaroscuro* & Leading Lines)
- **Contrast Directs the Eye**: The eye jumps immediately to the brightest, highest-contrast region. Dimming inactive panels to `0.18` creates instant *chiaroscuro* without moving anything.
- **Leading Lines in Motion**: Use directional `flow(pathId, #HEX, packets)` and `trace(curveId, #HEX)` to physically carry the viewer's gaze from cause (left/bottom) to effect (right/top).

---

## Part II — Digital & Interactive Scene Design

### 1. Progressive Disclosure & The "Martini Glass" Arc
Complex analytical diagrams fail when shown all at once (cognitive overload). Follow the **Martini Glass** structure:
1. **The Rim (Step 1 — Hook)**: Frame the core contrast or tension tightly (`1` focal question, `1` visual contrast).
2. **The Stem (Steps 2..N-1 — Guided Sequence)**: **One insight per step.** Each beat answers one causal question (*"Who gets excluded?"*, *"Where does surplus drain?"*, *"What clamps overshoot?"*).
3. **The Base (Final Step — Open Exploration)**: `Camera: full`, `Show: *`, `Animate: reset`. Pull back to the complete canonical picture so the reader can inspect any sub-panel, click-to-zoom, or open the fullscreen lightbox (`⛶`).

### 2. Bidirectional State Determinism
Interactive readers scrub backward (`← Prev`) and jump directly to non-adjacent steps via the timeline scrubber.
- **Pure Keyframe States**: Every step in `docs/scenes/scene_*.md` must explicitly define the complete visibility state (`Show`, `Dim`, `Hide`) rather than relying on cumulative side effects from previous steps.
- **Clean Rollback**: Jumping from Step 4 back to Step 1 must cleanly re-hide Step 2–4 flows/bars and reset animations to their Step 1 state with zero leftover packet dots or half-drawn strokes.

### 3. Scannable Narration & Minimal Gaze Travel
- **Zero-Bounce Layout**: Keep the narration docked directly beneath the `16:9` stage (`.story-ribbon`) so the reader's eyes shift vertically by a few degrees instead of bouncing across a wide side panel.
- **Concise Beats**: Keep each step's prose to **1–3 crisp sentences**, backed by **2–3 quantitative evidence chips** rendered in KaTeX (`λ_D = 0.205`, `p* = $228`, `b_M = 160`).
- **Title + Prose Complementarity**: Never repeat the exact same sentence in the step title, SVG label, and prose; let the **SVG show the geometry**, the **Title state the mechanism**, the **Chips pin the numbers**, and the **Prose explain the "why"**.

### 4. Semantic SVG Scene Graphs
- **Atomic Object Binding (`data-owner`)**: Bind every `<text>` annotation in `#layer-annotations` to its owning geometry (`panel-*`, `card-*`, `flow-*`, `hud-*`). Hiding or dimming a box must hide or dim its text labels together—never leave orphaned floating labels.
- **Preserve Native SVG Anchors**: Keep diagram `<text>` inside the SVG coordinate system (`getBBox()` / `viewBox`) rather than floating HTML overlays over transformed groups; apply KaTeX typesetting in the HTML Story Ribbon.
- **Accessibility & Reduced Motion**: Respect `prefers-reduced-motion: reduce` by jumping directly to settled `Show`/`Dim`/`Hide` states without motion sickness, and ensure every step is reachable via keyboard (`Space`/`→`, `←`, `I` for Object IDs).

---

## Part III — Authoring Checklist for `docs/scenes/scene_*.md`

Before finalizing edits to any scene spec in `docs/scenes/`:

1. **One Insight Per Step**: Does each step answer a single clear question without cramming 3 unrelated concepts?
2. **Clean Zoom Frustum**: On every `fit(...)` step, are `@hud` banners in `Hide` so no header/footer gets sliced at the viewport edge?
3. **Context vs. Clutter**: Are background panels outside the focus in `Dim` (`0.18`) when helpful for orientation, and future-only flows/bars in `Hide` (`0.0`)?
4. **Atomic Labels**: Press **`I`** (or click **`IDs`**) in the browser to verify hovering a panel/card highlights the expected `Object ID` and hiding it hides its text cleanly.
5. **Canonical Full Frame Finale**: Does the final step use `Camera: full`, `Show: *`, `Dim: -`, `Hide: -` so the reader always finishes on the complete, unclipped diagram?
6. **Bidirectional Scrub Test**: Click Step `1 → 3 → 1 → 4 → 2` in the scrubber to verify zero stuck bars, zero floating labels, and smooth camera transitions.

---

## 7. Production Learnings from Worlds 0–2 (`L00–L20`)

1. **Direct Endpoint Scaling (`sweep`)**: Animate `<line>` `(x2, y2)` and `<circle>` `r` attributes directly instead of `<g>` transform `scale` so strokes stay crisp and arrowheads never bloat (`L01`, `L10`, `L17`, `L18`).
2. **Hide Static End-Position Duplicates**: When an arrow rotates (`spin`) or sweeps into place, hide any static arrow sitting at the target position (`L01` Step 2–3, `L02` Step 1–3).
3. **Stepped Multi-Beat Cycles & Path Followers**: Use `spin(id, deg, speed, fromDeg, steps)` for discrete multi-step turns with pauses (`L02` 4-beat `× i` cycle), `sweep(id, from, to, delay)` for sequential head-to-tail builds (`L17`, `L18`), and `trace(pathId, color, followerId)` so vector tips ride the exact curve (`L08`, `L10`).
4. **Auto-Framed Spirals & Optical Magnifier Loupes**: For partial-sum spirals (`L17`, `L18`), auto-fit both the main chain (`N = 160`) and a circular **Magnifier Loupe** centered on exact $\zeta(s)$ so the converging tail is always visible.
5. **Chapter Covers, `Try this:` Prompts & Mandatory Segues**: Give every world an animated **Chapter Cover** (`#/chapter/N`), end every level's Step 4 with a concrete **`Try this:`** experiment and **Segue**, and keep `KeyN` / `KeyI` shortcuts active even when range sliders hold focus.
6. **World-Scoped Regression QA**: Crystallize every user-feedback fix into `tests/scene/parseSceneSpec.test.ts` or `scripts/qa/verify.mjs` and run `npm run qa:changed` (or `npm run qa:w1` / `qa:w2` / `qa:w3`) during iteration.
7. **Zero-Jitter Explore Sliders**: Use `<ControlSlider>` in `StoryRibbon.tsx` (static label $\to$ `<input type="range">` $\to$ fixed-width `tabular-nums` readout) so dragging across `0` or digit boundaries causes `0px` horizontal shift.
8. **Exact Curves, Clipping & Valid Markers**: Never approximate level sets (e.g., use exact hyperbolas in L26 and exact Cassini ovals in L27), always clip panel fabrics and magnifier loupes with `<clipPath>`, and only reference defined SVG markers (`#arrow-blue`, `#arrow-pine`, `#arrow-brass`, `#arrow-red`).
9. **Basis Color Coding & Counter-Example Contrasts**: Consistently color `Δx`/$u$ in Prussian Blue (`#1D4E89`) and `iΔy`/$v$ in Forest Pine (`#2D6A4F`), and pair every analytic invariant with a Vermilion (`#C0392B`) counter-example (such as `Shear p > 1`, `tweak k > 0`, or signed canceling area lobes) so the reader sees *what breaks* when the theorem's hypothesis fails.
10. **3D Overlay Contrast & Deep Dive Pills**: Place 3D viewport explainers on `#FCFBF7/95` plates with `#1A1917` ink and colored swatch dots (avoid low-contrast yellow text), and keep inline Deep Dive links as compact top-right corner pills that never overlap panel titles.
