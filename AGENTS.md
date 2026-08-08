# Agent Instructions

## Project Intent

This project is a generative art instrument built around cellular automata. React owns the interface and shared instrument state; Three.js and shader passes own simulation and rendering.

The app has moved past the initial living-canvas milestone. It now includes a shader-backed automata engine, configurable Life-like rules, visual modes, seeding systems, brush tools, previews, and shared state infrastructure. Future work should extend these existing systems before creating new ones.

## Working Style

- Work in small, working increments that keep the app runnable.
- Lean on the existing structure whenever possible. New additions should fit the current shape of the app before introducing new patterns.
- Prefer readable, modular code over clever compact code.
- Prefer clear functions, small modules, and direct data flow.
- Explain important architecture choices briefly as the project evolves.
- Keep the user in the loop before broad refactors, state-model changes, render-state format changes, or dependency additions.
- When uncertain, prefer the smallest useful change that keeps the project understandable.

## Reuse Existing Internals First

- Before changing a subsystem, check whether its directory has a local `README.md` with usage, intent, or implementation notes. Treat it as the first stop for module-specific context, then inspect the code.
- Before adding a randomizer, seed pathway, brush primitive, preview system, preset shape, state pathway, or shader-side data channel, inspect the existing internals and reuse or extend them where practical.
- Shared randomizers, seeding utilities, mask generators, preview overlays, palette/rule config, and store actions should be treated as the default extension points.
- Avoid parallel systems for similar concepts. If a new feature seems to need a separate path, first check whether the existing rule, grid, visual, seed, brush, or preset path can support it cleanly.
- Keep section-level configuration and preset actions composable so future combined presets can reuse the same rule, grid, seed, brush, and visual state paths.

## Architecture Preferences

- Use React + TypeScript for UI and application state.
- Use direct Three.js for shader/render-target work unless the project clearly benefits from a scene-oriented abstraction.
- Keep simulation, rendering, business logic, and engine-like behavior outside React components where practical.
- Treat cellular automata rules, palettes, visual modes, seeds, brush shapes, and presets as data/configuration where possible.
- Avoid hardcoding Conway-specific assumptions into shared infrastructure.
- Avoid architecture theater. Do not introduce broad managers, registries, factories, plugin systems, complex inheritance, or generalized abstractions unless repeated real use cases already exist.
- Prefer boundaries that help experimentation rather than boundaries that create bureaucracy.

## Current Architecture Context

- The simulation uses unsigned-byte RGBA render targets and ping-pong state textures.
- `R` stores exact rule state as unsigned bytes: empty `0`, refractory
  countdown `1–254`, and alive `255`. Only alive cells count as neighbours;
  only empty cells are eligible for birth.
- `G+B` pack one tagged 16-bit lifecycle value. Codes `0–32767` carry a
  15-bit age payload and codes `32768–65535` carry a 15-bit visual-decay
  payload, so decay remains identifiable when its normalized phase is zero.
- `A` stores lineage data. Indexed grids use bytes `0–7` as lineage IDs.
  Hue-saturation image grids reserve byte `0` for neutral cells and use bytes
  `1–240` for 24 hue bands across 10 saturation levels. Bytes `241–255` are
  currently unused.
- Keep the default rule and display shaders lineage-free. Lineage inheritance
  and color decoding belong in generated shader variants selected by the
  applied lineage strategy and encoding.
- Preserve age/decay phase continuity across visual-mode switches unless deliberately changing the state format.
- Refractory shading is a 2D presentation mode independent of visual decay.
  It colors `R = C - 2 ... 1` in countdown order and hides tagged decay once
  `R` reaches zero. Its manually tuned colors are changed only by its dedicated
  controls, not by global or Visual randomization.
- The spare ping-pong target may be used as previous-state memory between passes, but do not read from and write to the same render target in a single pass.
- Brush-added live cells should start with one age step packed into `G+B`; erased cells should clear to dead/zero phase.
- Keep seed, brush, and direct grid mutation behavior aligned with phase packing.

## Seeding, Brush, And Preview Context

- Seeding is modular and mask-oriented. Whole-grid seeding, local brush stamps, fixed patterns, and future emitters should share pattern-generation code where practical.
- Stochastic modes need editable/rerollable seed values. Deterministic modes should not expose seed fields when the seed has no effect.
- Changing a seed mode in custom controls should not mutate the grid by itself. Explicit apply/reroll actions and preset clicks may apply immediately.
- Toolbar Sprout means reroll/reapply the current seed pattern. Shuffle means broader full-instrument randomization.
- Brush primitives are quick draw tools. More complex procedural/local seed brushes belong in Brush Designer.
- Brush Designer reuses seed pattern logic over brush-sized local bounds. Editing custom brush settings should not silently switch away from the user's selected primitive.
- Canvas preview overlay is reusable preview infrastructure, not brush-specific UI.
- Primitive brushes may use bordered adaptive previews; procedural/custom/fixed patterns should preview actual affected mask cells.
- Current brush behavior supports left-add and right-erase. Stroke applies on press/move, Continuous overrides while held, and Burst overrides for a fixed number of automata steps while the pointer remains down.
- Future emitters are likely persistent tools rather than brushes, but should share mask/preview/pattern internals where practical.

## Snapshots, Presets, And Grid-Dependent State

- Snapshot and preset work should preserve the resolved grid dimensions that produced a pattern. Store the active grid width/height as reproducibility metadata rather than relying only on whether the grid was auto-derived or manually set.
- Grid-dependent features should restore or validate against the resolved snapshot/preset grid before applying seeds, rules, or other pattern-sensitive state.
- Future grid-local features such as custom rule zones should serialize their areas in cell coordinates when exact reproduction matters. Use normalized coordinates only when the feature is explicitly intended to scale across resolutions.
- Avoid storing grid-local feature geometry in canvas pixels or viewport percentages; those drift across window sizes, zoom states, and display modes.

## Suggested Structure

```txt
src/
  app/
  constants/
  controls/
    components/
      ui/
      layout/
      domain/
    screens/
    sections/
    volume/
  simulation/
    engine/
    shaders/
    rules/
  state/
  utilities/
  visual/
```

This structure can evolve, but new code should keep clear boundaries between UI, state, simulation, rules, shaders, shared utilities, and visual styling.

## Code Guidelines

- Use TypeScript types for shared concepts such as rules, palettes, simulation settings, seeds, brushes, presets, and visual modes.
- Put shared defaults, options, presets, and similar configuration data under `src/constants`.
- Put generic reusable helpers under `src/utilities`.
- Prefer existing utility modules such as `colorUtils`, `randomUtils`, `numberUtils`, `gradientUtils`, and `paletteUtils` before adding local helper copies.
- Keep domain-specific helpers near their feature modules when they encode business rules or state-format assumptions, such as seed/brush parameter validation, named clamp wrappers, shader packing, or engine uniform wiring.
- Keep shader source isolated in dedicated modules.
- Keep React components focused on UI composition, event handling, and passing user-facing state.
- Keep grouped UI controls in `src/controls` as the control surface grows.
- Organize shared control components by responsibility: generic widgets in
  `components/ui`, panel structure in `components/layout`, and feature-aware
  controls in `components/domain/<feature>`. Generic UI must not import domain
  state.
- Name complete store-free sections `XSectionView`, store-connected wrappers
  `XSection` or `VolumeXSection`, container-free content `XControls`, and
  arbitrary-content section containers `XSectionShell`.
- Split multi-screen controls into screen components and smaller section components before a panel becomes hard to scan.
- Keep persistent control-panel chrome, such as toolbar navigation and close controls, in the panel shell rather than individual screens.
- Let control sections and screens subscribe to shared Zustand state directly instead of passing broad state/action bags through panel components.
- Split visual-mode-specific controls into separate mode components as the visual system grows.
- Keep component-specific styles near the component, using `App.css` only for app-shell and genuinely shared styles.
- Prefer named action handlers for user operations so panel controls, keyboard shortcuts, and mouse controls can share behavior; mode-specific controls may override matching general controls.
- Keep shared instrument state and cross-component actions in `src/state`; keep `App.tsx` as a thin shell when possible.
- Add comments only where shader/GPU behavior, non-obvious math, or state-format assumptions need orientation.

## Dependency Policy

- Do not add libraries just for convenience or future possibilities.
- Only suggest a new package when it provides a clear performance, rendering, platform, or maintainability benefit that simple local code cannot reasonably provide.
- Explain what problem the dependency solves, why local code is not enough, and what tradeoff it introduces.

## UI Direction

- This is a visual instrument, so the canvas/main experience should stay in focus.
- Let the grid/canvas fill the available viewport unless a feature explicitly needs reserved space.
- Keep controls dismissible or visually secondary so the canvas remains the center stage.
- Organize controls by intent, such as transport, grid, rules, palette, visual settings, seeds, and brushes.
- Prefer lucide-react icons for control affordances, toggle states, and compact visual labels when icons improve scanability.
- Use icons sparingly and consistently; avoid icon overload or decorative icons that compete with the canvas.
- Prefer minimal, functional controls over dashboard-like UI.
- Avoid heavy panels, decorative surfaces, and clutter unless specifically requested.

## Development Workflow

- The user owns the visible Vite dev server and normally runs it at `http://localhost:5173`.
- Do not start, stop, or restart the dev server unless explicitly asked.
- Use `npm run lint` when touching TypeScript/React code significantly.
- Use `npm run build` when changes affect app wiring, shader modules, render state, package configuration, or other areas where bundling/type integration matters.
- Avoid ritual verification after tiny documentation-only edits.
- Do not commit changes unless the user explicitly asks.
