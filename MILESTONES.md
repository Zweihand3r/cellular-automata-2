# Milestones

This file tracks what the project is building next. Keep it lightweight: enough context for a new session to understand the current target without turning it into project management overhead.

## Current Milestone: Living Canvas

Goal: create the first visible shader-backed cellular automata canvas and a minimal control surface.

### Target

- Replace the default Vite UI with a minimal visual-instrument layout.
- Install and use Three.js for shader rendering and render targets.
- Render a canvas-focused first screen.
- Create the first shader-backed cellular grid.
- Add basic Conway-style stepping.
- Add play/pause, reset/randomize, and speed controls.

### Completed

- Created Vite React TypeScript scaffold.
- Installed project dependencies.
- Verified the initial scaffold with `npm run build`.
- Initialized local Git repository on `main`.
- Added `AGENTS.md` with project and collaboration instructions.

### Next

- Commit the initial setup.
- User runs the Vite dev server locally with `npm run dev` when visual feedback is needed.
- Install Three.js.
- Replace the default Vite screen with a minimal app shell.
- Add the first canvas component.

### Workflow Notes

- The user owns the visible dev server terminal.
- Agents should use `npm run build` as the baseline verification command.
- Agents should use `npm run lint` after meaningful TypeScript/React edits when practical.

## Future Milestones

### Rule Instrument

- Add cellular automata rule presets.
- Represent rules as data instead of hardcoded shader assumptions.
- Add custom `B/S` rule parsing.
- Add a compact rule-selection UI.

### Visual Instrument

- Store cell age or memory in texture channels.
- Add age-based shading.
- Add palette presets.
- Add trails, decay, or recent-death visualization.
- Add visual mode controls.

### Interaction

- Add pointer-based cell painting.
- Add brush size and brush mode controls.
- Add clear/randomize region actions.
- Explore pointer disturbances as a performance-friendly creative control.

### Presets And Persistence

- Save/load local instrument presets.
- Export/import settings.
- Capture rule, palette, speed, grid size, and visual mode together.
