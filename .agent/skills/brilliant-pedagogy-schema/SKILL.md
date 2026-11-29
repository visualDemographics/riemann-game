---
name: brilliant-pedagogy-schema
description: Enforces the 5-part Brilliant.org-style lesson TypeScript schema and 3-zone workspace architecture across all curriculum acts in src/content/.
---

# Brilliant Pedagogy Schema

## 3-Zone Workspace Layout
Every curriculum module renders inside the 3-zone workspace:
1. **Left Pane**: Narrative Hook + Rigorous Theory Block with KaTeX derivations.
2. **Center Pane**: Interactive 2D Canvas or Three.js Widget.
3. **Bottom/Right Drawer**: Interactive Checkpoint + collapsible **"Unbox Grad Proof"** chamber.

## 5-Part Lesson Schema
Every lesson/act in `src/content/` must include:
1. **Narrative Hook**: Concise, motivating opening framing the mathematical mystery.
2. **Interactive Exploration Prompt**: Actionable prompt bound directly to widget state/controls.
3. **Rigorous Theory Block**: Clear derivations using canonical KaTeX notation.
4. **Interactive Checkpoint**: Question(s) with targeted wrong-answer feedback explaining the misconception.
5. **Optional "Unbox Grad Proof" Trigger**: Links to graduate chambers (I-G through IV-G) or Track 2/3 extensions.

## Track Gating
- **Track 1 — Intuitive Core**: Prologue + Acts I–V.
- **Track 2 — Classical Rigor**: Track 1 + Unbox Chambers I-G–IV-G + Act VI.
- **Track 3 — Modern Frontier**: Track 2 + Acts VII–IX.
- **Prologue (Module 0)**: 4-question visual Flight Check; passing all 4 unlocks Act I immediately; any missed question routes to its targeted 7-minute mini-level (0.1–0.4).
