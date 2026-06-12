# Milestones

This file is a lightweight project map. Keep detailed implementation history in Git commits, not here.

## Current Milestone: Visual Instrument

Goal: make the shader-rendered canvas more expressive without losing the fast, playable feel.

### Target

- Add age-based shading or another lightweight memory channel.
- Add palette presets.
- Add trails, decay, or recent-death visualization.
- Add compact visual mode controls.

### Next

- Decide the first visual memory representation in the render targets.
- Add a small palette data model and preset list.
- Keep controls grouped and secondary to the canvas.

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

### Rule Instrument

- Added data-driven Life-like rules and presets.
- Added live birth/survival rule editing without resetting the grid state.
- Added shader rule masks for configurable birth and survival counts.
- Added an in-panel preset selection screen.

## Later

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
