# Agent Instructions

## Project Intent

This project is a generative art instrument built around cellular automata. React owns the interface and application state, while the simulation and rendering should move toward a shader/GPU-driven architecture.

The first working milestone is a simple shader-rendered cellular automata grid with basic transport controls. Future work should make it easy to add rule presets, custom rules, age-based shading, palettes, trails, brush interaction, saved visual presets, and combined instrument presets that can capture grid state, rules, and visual configuration together.

## Collaboration Style

- Work in small, visible increments.
- Build something visible and usable first, then improve structure based on real needs that emerge from the code.
- Prefer readable, modular code over clever compact code.
- Explain important architecture choices briefly as the project evolves.
- Keep the user in the loop before broad refactors or dependency additions.
- Run verification commands after meaningful edits when practical.
- When uncertain, prefer the smallest useful change that keeps the project runnable and understandable.

## Architecture Preferences

- Use React + TypeScript for UI and state.
- Prefer direct Three.js for shader/render-target work unless the project later benefits from a scene-oriented abstraction.
- Keep simulation code separate from React controls.
- Treat cellular automata rules, palettes, and visual modes as data/configuration where possible.
- Keep section-level configuration and preset actions composable so future combined presets can reuse the same rule, grid, and visual state paths instead of creating a parallel preset system.
- Avoid hardcoding Conway-specific assumptions into shared infrastructure.
- Avoid architecture theater. Do not introduce broad managers, registries, factories, plugin systems, complex inheritance, or generalized abstractions unless repeated real use cases already exist.
- Prefer boundaries that help experimentation rather than boundaries that create bureaucracy.

## Suggested Structure

```txt
src/
  app/
  controls/
  simulation/
    engine/
    shaders/
    rules/
  state/
  visual/
```

This structure can evolve, but new code should keep clear boundaries between UI, simulation, rules, and visual styling.

## Code Guidelines

- Use TypeScript types for shared concepts such as rules, palettes, simulation settings, and visual modes.
- Put shared defaults, options, presets, and similar configuration data under `src/constants`.
- Keep shader source isolated in dedicated modules.
- Keep React components focused on UI composition and event handling.
- Keep grouped UI controls in `src/controls` as the control surface grows.
- Split multi-screen controls into screen components and smaller section components before a panel becomes hard to scan.
- Keep persistent control-panel chrome, such as toolbar navigation and close controls, in the panel shell rather than individual screens.
- Let control sections and screens subscribe to shared Zustand state directly instead of passing broad state/action bags through panel components.
- Split visual-mode-specific controls into separate mode components as the visual system grows.
- Keep component-specific styles near the component, using `App.css` only for app-shell and genuinely shared styles.
- Prefer named action handlers for user operations so panel controls and future keyboard shortcuts can share behavior.
- Keep shared instrument state and cross-component actions in `src/state`; keep `App.tsx` as a thin shell when possible.
- Keep simulation, rendering, business logic, and engine-like behavior outside React components where practical.
- Prefer clear functions, small modules, and direct data flow.
- Prefer lightweight state management and direct control flow. Zustand-style state is a better fit than Redux-style ceremony if shared state becomes useful.
- Add comments only where shader/GPU behavior or non-obvious math needs orientation.
- Do not introduce large dependencies without a clear reason.
- Do not add libraries just for convenience or future possibilities. If a dependency seems useful, explain what problem it solves, why simple code is not enough, and what tradeoff it introduces.
- Temporary prototype code is acceptable when it helps validate an idea quickly, but keep it isolated so it can be replaced cleanly later.

## UI Direction

- This is a visual instrument, so the canvas/main experience should stay in focus.
- Let the grid/canvas fill the available viewport unless a feature explicitly needs reserved space.
- Keep controls dismissible or visually secondary so the canvas remains the center stage.
- Organize controls by intent, such as transport, grid, rules, palette, and visual settings.
- Prefer lucide-react icons for control affordances, toggle states, and compact visual labels when icons improve scanability.
- Use icons sparingly and consistently; avoid icon overload or decorative icons that compete with the canvas.
- Prefer minimal, functional controls over dashboard-like UI.
- Avoid heavy panels, decorative surfaces, and clutter unless specifically requested.

## Development Workflow

- The user may run the Vite dev server in their own terminal with `npm run dev`.
- Use `npm run build` as the baseline verification command.
- Use `npm run lint` when touching TypeScript/React code significantly.
- Do not commit changes unless the user explicitly asks.

