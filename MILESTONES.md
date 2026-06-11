# Milestones

This file is a lightweight project map. Keep detailed implementation history in Git commits, not here.

## Current Milestone: Rule Instrument

Goal: make the automata rules configurable without turning the code into a generalized framework.

### Target

- Represent rules as simple data instead of Conway-specific assumptions.
- Add a small set of rule presets.
- Pass rule choices into the shader through compact uniforms.
- Add a minimal rule-selection control that keeps the canvas dominant.
- Preserve the existing Living Canvas behavior as the default.

### Next

- Define a small rule type and preset list.
- Convert birth/survival counts into shader-friendly masks.
- Update the simulation shader to use rule masks.
- Add a compact rule selector to the control panel.

## Completed Milestones

### Setup

- Created the Vite React TypeScript scaffold.
- Installed project dependencies.
- Initialized local Git on `main`.
- Added `AGENTS.md` and this milestone map.

### Living Canvas

- Built the first shader-backed automata canvas with Three.js.
- Added GPU Conway-style stepping with ping-pong render targets.
- Added minimal play/pause, randomize, speed, grid-size, and wrap controls.
- Replaced the default Vite UI with a canvas-focused visual instrument layout.
- Verified the milestone with build/lint checks.

## Later

### Visual Instrument

- Add age-based shading.
- Add palette presets.
- Add trails, decay, or recent-death visualization.
- Add compact visual mode controls.

### Interaction

- Add pointer-based cell painting.
- Add brush size and brush mode controls.
- Add clear/randomize region actions.

### Presets And Persistence

- Save/load local instrument presets.
- Export/import settings.
- Capture rule, palette, speed, grid cell size, boundary mode, and visual mode together.

## Workflow Notes

- The user owns the visible Vite dev server terminal.
- Agents should use `npm run build` as the baseline verification command.
- Agents should use `npm run lint` after meaningful TypeScript/React edits when practical.
- Do not use this file as a changelog.

