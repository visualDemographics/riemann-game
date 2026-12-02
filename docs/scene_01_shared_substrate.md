# Scene 01 Spec: `01_shared_substrate.svg`

Edit this file and save—Vite hot-reloads Scene 1 in the browser immediately.
Tip: Press **`I`** in the browser on Scene 1 to toggle the on-stage **SVG Object ID Inspector** (hover any element to see its ID, click to copy).

---

## 1. Addressable SVG Object Inventory

Every `Object ID` below controls **both** its SVG geometry (`#layer-topology` / `#layer-flows`) **and** its bound text labels (`data-owner="<id>"` in `#layer-annotations`).

| Object ID | Kind | BBox `(x, y, w, h)` | Visual Elements & Bound Labels Controlled |
| :--- | :--- | :--- | :--- |
| `hud-header` | `hud` | `60, 32, 920, 68` | Top-left title `"THE SHARED SUBSTRATE: ONE PHYSICAL ECONOMY, TWO PROTOCOLS"` |
| `hud-hurwicz-badge` | `hud` | `1480, 36, 380, 58` | Top-right badge `"HURWICZ MECHANISM FRAME: Protocol = (Message M, Rule μ, Outcome h)"` |
| `hud-footer` | `hud` | `60, 962, 1800, 72` | Bottom prompt bar `"Core Engineering Question: How do you route goods, care..."` |
| `sector-digital-goods` | `panel` | `105, 210, 490, 585` | Left panel (`SECTOR D // SCALABLE GOODS`), metrics table (`l_D = 0.04`, `λ_D = 0.205`) |
| `goods-production-blocks` | `subpanel` | `145, 300, 410, 115` | Parallel rails & inventory tank inside Sector D |
| `sector-relational-care` | `panel` | `1325, 210, 490, 585` | Right panel (`SECTOR R // RELATIONAL CARE`), metrics table (`λ_R = 0.968`, `4.7× Floor`) |
| `care-slot-grid` | `subpanel` | `1365, 300, 410, 115` | 4×3 fixed human time-slot grid (`C_R = 112`) & zero-buffer cross inside Sector R |
| `center-agent-network` | `group` | `690, 200, 540, 570` | Dashed agent orbit ring + all 8 citizens (`agent-1` .. `agent-8`) + `f₁..f₈` labels |
| `agent-1` .. `agent-8` | `node` | `r = 22` around `(960, 500)` | Individual citizen circles (`agent-1` top 12 o'clock clockwise to `agent-8`) |
| `controller-socket` | `node` | `852, 375, 216, 250` | Center dashed hexagon `"CONTROLLER SLOT ?"` |
| `ecological-boundary` | `frame` | `60, 121, 1800, 809` | Outer green dashed planetary boundary box + top pill `"HARD ECOLOGICAL BOUNDARY (b_M = 160)"` |
| `biophysical-reservoir` | `panel` | `260, 838, 1400, 62` | Bottom reservoir bar `"BIOPHYSICAL THROUGHPUT CAP"` + `"Σ Material Flow ≤ b_M (160)"` |
| `ecological-load-bar` | `bar` | `784, 862, 330, 14` | Green fill bar inside `biophysical-reservoir` |
| `flow-goods-to-agents` | `flow` | `595, 455 -> 690, 492` | Teal arrow: Sector D output → Agents |
| `flow-agents-to-goods` | `flow` | `692, 518 -> 598, 550` | Slate return arrow: Agents → Sector D |
| `flow-care-to-agents` | `flow` | `1325, 455 -> 1230, 492` | Terracotta arrow: Sector R output → Agents |
| `flow-agents-to-care` | `flow` | `1228, 518 -> 1322, 550` | Slate return arrow: Agents → Sector R |
| `agent-controller-spokes` | `flow` | `737..1183 -> 852..1068` | 8 radial dashed brass signal spokes between Agents and Controller Socket |
| `flow-eco-to-goods` | `flow` | `420, 838 -> 350, 798` | Green extraction arrow: Biophysical Reservoir → Sector D |
| `flow-eco-to-care` | `flow` | `1500, 838 -> 1570, 798` | Green extraction arrow: Biophysical Reservoir → Sector R |

---

## 2. Group Aliases (`@alias`)

Use `@alias` shortcuts in `Camera`, `Show`, `Dim`, or `Hide` columns below:

| Alias | Expands To |
| :--- | :--- |
| `@hud` | `hud-header, hud-hurwicz-badge, hud-footer` |
| `@sectors` | `sector-digital-goods, goods-production-blocks, sector-relational-care, care-slot-grid` |
| `@center` | `center-agent-network, controller-socket` |
| `@agent-flows` | `flow-goods-to-agents, flow-agents-to-goods, flow-care-to-agents, flow-agents-to-care, agent-controller-spokes` |
| `@eco` | `ecological-boundary, biophysical-reservoir, ecological-load-bar` |
| `@eco-flows` | `flow-eco-to-goods, flow-eco-to-care` |

---

## 3. Step Cue Sheet (Camera, Visibility & Animations)

- **Camera**: `fit(id1, id2, pad=76)` zooms smoothly to frame those objects; `full` returns to `0 0 1920 1080`.
- **Show / Dim / Hide**:
  - `Show`: `opacity: 1` (use `*` to show every object in the SVG at full opacity).
  - `Dim`: `opacity: 0.18` (keeps background context softly visible).
  - `Hide`: `opacity: 0` (completely hides the object and its text labels).
- **Animate**: semicolon-separated actions:
  - `pulse(id1, id2)`
  - `flow(pathId, #HEX, packets)`
  - `grow(barId, left|bottom)`
  - `trace(pathId, #HEX)`
  - `reset` (settles all bars/paths to their full canonical picture)

| Step | Label | Camera | Show | Dim | Hide | Animate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1` | `1 · Two Sectors` | `fit(sector-digital-goods, sector-relational-care, pad=76)` | `@sectors` | `@center` | `@hud, @eco, @agent-flows, @eco-flows` | `pulse(sector-relational-care, care-slot-grid)` |
| `2` | `2 · Agents & Controller Socket` | `fit(center-agent-network, controller-socket, pad=90)` | `@center, @agent-flows` | `@sectors` | `@hud, @eco, @eco-flows` | `flow(flow-goods-to-agents, #699B9C, 2); flow(flow-care-to-agents, #D96B43, 2); flow(agent-controller-spokes, #D4A346, 1)` |
| `3` | `3 · Planetary Ceiling b_M = 160` | `fit(ecological-boundary, biophysical-reservoir, pad=80)` | `@eco, @eco-flows` | `@sectors, @center` | `@hud, @agent-flows` | `grow(ecological-load-bar, left); flow(flow-eco-to-goods, #7FA070, 2); flow(flow-eco-to-care, #7FA070, 2)` |
| `4` | `4 · Full Frame` | `full` | `*` | `-` | `-` | `reset` |

---

## 4. Step Narration (Story Ribbon Content)

| Step | Title | Chips | Narrative |
| :--- | :--- | :--- | :--- |
| `1` | `Elastic Manufacturing vs. Labor-Bound Care` | `Goods λ_D = 0.205 \| Care λ_R = 0.968 (4.7×) \| C_R = 112` | `Hold physics fixed before choosing rules: digital goods scale via parallel lines (λ_D = 0.205, I_D > 0), while relational care is locked into live human time slots (λ_R = 0.968 = 4.7×, C_R = 112).` |
| `2` | `Eight Agents Awaiting a Control Protocol` | `Agents 1–8 \| Shared Socket` | `Eight citizens—from top capital owner Agent 1 down to low-income worker Agent 7—work, consume, and fall ill on this identical substrate. The central socket sits empty, waiting for either Market Capitalism or SOTA Cybernetics to coordinate their exchanges.` |
| `3` | `The Hard Ecological Boundary Below Both Sectors` | `Cap b_M = 160` | `All physical output draws energy and raw materials from the biophysical reservoir below. Crossing b_M = 160 triggers ecological breakdown regardless of how fast money or planners compute.` |
| `4` | `Two Protocols on One Biophysical Economy` | `Hurwicz Frame` | `Zooming out reveals the complete Hurwicz mechanism-design setup: every difference you see in the next chapters comes purely from the controller rules, not from changing the laws of physics.` |
