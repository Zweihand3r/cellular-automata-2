# Agent Instructions

## Project Intent

This project is a generative art instrument built around cellular automata. React owns the interface and shared instrument state; Three.js and shader passes own simulation and rendering.

The app has moved past the initial living-canvas milestone. It now includes a shader-backed automata engine, configurable Life-like rules, compositional visual layers, seeding systems, brush tools, previews, and shared state infrastructure. Future work should extend these existing systems before creating new ones.

## Working Style

- Work in small, working increments that keep the app runnable.
- Lean on the existing structure whenever possible. New additions should fit the current shape of the app before introducing new patterns.
- Prefer readable, modular code over clever compact code.
- Prefer clear functions, small modules, and direct data flow.
- Explain important architecture choices briefly as the project evolves.
- Keep the user in the loop before broad refactors, state-model changes, render-state format changes, or dependency additions.
- When uncertain, prefer the smallest useful change that keeps the project understandable.

## Work Modes, Milestones, And Local Execution Plans

- Direct prompting is the default work mode. Treat the user's current request
  as the complete scope unless they explicitly invoke a milestone, phase, or
  local execution plan.
- Direct work may include fixes, experiments, fine-tuning, post-phase
  adjustments, or edits to a milestone or plan itself. The presence of an
  active milestone or plan does not make that document an automatic task queue.
- Use milestone-guided work only when the user explicitly asks to work on a
  milestone or phase. `MILESTONES.md` is the tracked, durable overview of its
  goals, fixed decisions, phases, status, and deferred work.
- Use plan-guided work only when the user explicitly asks to implement or
  follow `.agent-plans/ACTIVE.md`. A request to discuss, review, or edit that
  plan is documentation work and does not authorize its implementation.
- Do not automatically read or execute `.agent-plans/ACTIVE.md` during direct
  work. When it is invoked, read `AGENTS.md`, the active milestone, and the
  complete plan before editing. Follow its checkpoints in order, keep its
  checklist current, and keep the app runnable between them.
- Keep `milestones/` for tracked summaries of completed milestones. Record
  important outcomes and deviations there, not every implementation step.
- Use the gitignored `.agent-plans/ACTIVE.md` for a detailed, disposable plan
  covering one current phase. A handoff prompt should explicitly invoke it.
- Never leave a durable product or architecture decision only in the ignored
  execution plan. Promote it to `MILESTONES.md`, `AGENTS.md`, or the relevant
  tracked module documentation before implementation depends on it.
- Do not update milestone status or plan checklists for incidental direct work
  unless the user asks. If direct work conflicts with a fixed milestone
  decision, point out the conflict instead of silently rewriting the tracker.
- Intervening direct work may make a local plan stale. Re-audit the plan against
  the current code whenever it is invoked after other changes.
- At completion of milestone- or plan-guided work, update the tracked milestone
  with status, meaningful outcomes, and necessary deviations before retiring
  or replacing the local execution plan.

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
- Treat cellular automata rules, palettes, visual profiles and layers, seeds, brush shapes, and presets as data/configuration where possible.
- Avoid hardcoding Conway-specific assumptions into shared infrastructure.
- Avoid architecture theater. Do not introduce broad managers, registries, factories, plugin systems, complex inheritance, or generalized abstractions unless repeated real use cases already exist.
- Prefer boundaries that help experimentation rather than boundaries that create bureaucracy.

## Current Architecture Context

- The simulation uses unsigned-byte RGBA render targets and ping-pong state textures.
- `R` stores exact rule state as unsigned bytes: empty `0`, refractory
  countdown `1–254`, and alive `255`. Only alive cells count as neighbours;
  only empty cells are eligible for birth.
- `G+B` pack one tagged 16-bit lifecycle value. Codes `0–32767` carry a
  15-bit age payload and codes `32768–65535` carry a 15-bit Trails payload,
  so Trails remain identifiable when their normalized phase is zero.
- `A` stores lineage data. Indexed grids use bytes `0–7` as lineage IDs.
  Hue-saturation image grids reserve byte `0` for neutral cells and use bytes
  `1–240` for 24 hue bands across 10 saturation levels. Bytes `241–255` are
  currently unused.
- Keep the default rule and display shaders lineage-free. Lineage inheritance
  and color decoding belong in generated shader variants selected by the
  applied lineage strategy and encoding.
- The 2D rule split shares one state texture and neighborhood, but each region
  owns its complete B/S/C transition. All living cells contribute to the
  shared neighbor count; evaluate the selector only for the current cell when
  choosing its transition. Future directional coupling belongs in dedicated
  shader variants rather than the ordinary shared-neighbor path. Before a
  split step evaluates survival or birth, clamp dead nonzero state to the
  current region's maximum refractory value; C2 therefore treats inherited
  refractory state as empty. Keep ordinary non-split simulation and display
  shaders free of split logic.
- Region layouts are cached generated shader variants shared by simulation,
  state interpretation and visualization. Layout parameter edits update
  uniforms only. Keep procedural organic layouts deterministic and texture-free;
  do not route analytic or procedural layouts through a custom-mask texture.
  Pattern aspect uses the current grid dimensions and must stay consistent
  across simulation, mutation, brush, and every region-outline projection.
- Preserve Age/Trails phase continuity across visual-layer switches unless deliberately changing the state format.
- The Refractory layer is independent of Trails. It colors
  `R = C - 2 ... 1` in countdown order and takes visual priority over Trails
  while `R > 0`; Trails onset controls whether their phase starts at death or
  after the countdown. Keep Refractory colors in its dedicated gradient state.
- After-refractory Trails use a tagged zero payload while `R > 0`, preserve
  that payload during the wait, and advance for the first time on the
  `R = 1` to `R = 0` step. Layer visibility never changes phase advancement.
- The 2D output chain is composed display, optional Glow, then optional
  Persistence. Persistence may run with any visual-layer combination and must
  not read from the target it is currently writing.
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

- Support only the current snapshot schema and version. Do not plan or
  implement backward-compatible snapshot migrations or legacy field aliases.
- Bump the snapshot version only for breaking serialized-contract changes,
  such as changing an existing key's data type or meaning, or renaming,
  removing, or replacing existing module/state keys. Reject older or
  mismatched versions with a clear error.
- Do not bump the snapshot version for additive top-level state keys when an
  omitted value can be supplied safely from that instrument's default snapshot
  without reinterpreting existing data. Keep newly captured and saved
  snapshots complete.
- Allow partial current-version clipboard and console imports. Require the
  current version and instrument type, merge omitted top-level state fields
  from that instrument's default snapshot, and validate the complete result.
  Supplied nested objects must be complete, and arrays replace their defaults.
  This supports partial authoring and additive same-version fields; it does not
  authorize migrations or aliases for older versions.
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

- Use TypeScript types for shared concepts such as rules, palettes, simulation settings, seeds, brushes, presets, and visual layers.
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
- Split visual-layer-specific controls into separate layer components as the visual system grows.
- Keep component-specific styles near the component, using `App.css` only for app-shell and genuinely shared styles.
- Prefer named action handlers for user operations so panel controls, keyboard shortcuts, and mouse controls can share behavior; feature-specific controls may override matching general controls.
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
- Run browser or UI-automation tests during a review only when the user
  explicitly requests them. A general request to review, verify, or check for
  regressions does not authorize opening or controlling a browser.
- If browser testing would materially improve confidence, explain what it
  would verify and ask the user before running it. Continue with appropriate
  non-browser validation unless browser testing is essential and permission is
  still pending.
- Use `npm run lint` when touching TypeScript/React code significantly.
- Use `npm run build` when changes affect app wiring, shader modules, render state, package configuration, or other areas where bundling/type integration matters.
- Avoid ritual verification after tiny documentation-only edits.
- Do not commit changes unless the user explicitly asks.
- Commit on the current branch, including `main`. Do not create branches unless
  the user asks.
