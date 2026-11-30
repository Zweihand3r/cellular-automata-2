# Agent instructions

## Project intent

This is a generative art instrument built around cellular automata. React owns
interface/configuration state; Three.js and shader passes own simulation and
rendering. Extend existing rule, visual, seed, brush, preview, and state systems
before introducing parallel pathways.

## Scope and working style

- Treat the current request as the complete scope. Work in small runnable
  increments; prefer readable modules, clear functions, and direct data flow.
- Explain important architecture choices briefly. Keep the user informed before
  broad refactors, state-model/render-format changes, or dependency additions.
- Choose the smallest useful change that fits the existing structure.
- `TODO.md` belongs to the user. Do not read, edit, or treat it as a task queue
  unless explicitly asked.

## Current documentation and optional plans

- [ARCHITECTURE.md](ARCHITECTURE.md) is the project map; [README.md](README.md)
  is the user-facing overview. Before changing a subsystem, read
  its nearest relevant README, then inspect code. Read parent/linked READMEs
  only as needed for shared contracts or dependencies.
- READMEs describe current behavior, ownership, extension points, and critical
  invariants. Update the owning explanation when behavior changes; use short
  summaries/links elsewhere instead of duplicating it.
- Keep durable decisions and concise rationale in the owning README. If a
  decision needs a separate longer note, link it from that README and retain
  the actionable current requirement there.
- `MILESTONES.md` is optional current-task tracking; `milestones/` contains
  historical records. Neither is part of normal task context or a source of
  current implementation requirements. Ignore them unless explicitly invoked,
  or investigating a critical bug whose history is needed after current
  READMEs/code prove insufficient. Verify historical claims against current code.
- Use milestone-guided work only when explicitly requested. Follow the invoked
  task scope; on completion, update current READMEs and archive its outcome.
  Do not change unrelated tracker/archive status for direct work.
- Read or implement `.agent-plans/ACTIVE.md` only when explicitly invoked.
  Discussing/editing a plan does not authorize its implementation. When invoked,
  read the complete plan and relevant current READMEs, re-audit it against code,
  follow checkpoints in order, and keep its checklist current. Keep the app
  runnable between checkpoints.
- Disposable plans and milestone history must never be the only home of a
  current contract. They do not automatically create a task queue.

## Architecture and reuse

- Use React + TypeScript for UI/state and direct Three.js for GPU work unless
  a concrete use case justifies another approach. Keep simulation, rendering,
  and business logic outside React components where practical.
- Treat rules, palettes, profiles/layers, seeds, brush shapes, and presets as
  typed configuration. Keep shared defaults/options/presets under
  `src/constants`, generic helpers under `src/utilities`, and domain helpers
  beside their feature. Reuse existing color, random, number, gradient, and
  palette utilities.
- Keep shader source in dedicated modules. Preserve the
  [shared GPU contract](src/simulation/README.md) across all readers/writers,
  mutation paths, and previews. Visual switches preserve lifecycle continuity;
  default shaders stay lineage-free with generated lineage variants.
- Never read from and write to the same render target in one pass.
- Reuse the existing rule/grid/visual/seed/brush/state paths and shared mask/
  preview infrastructure. Keep section configuration and preset actions
  composable for combined presets. Avoid Conway-only assumptions.
- 2D/2.5D share one simulation; Volume has its own store and live engine.
  [State](src/state/README.md), [engine](src/simulation/engine/README.md), and
  [rules](src/simulation/rules/README.md) own their detailed boundaries.
- Stochastic generation needs reproducible seed values. Configuration edits,
  preview, and explicit application retain their existing boundaries;
  see [seeding](src/simulation/seeding/README.md) and
  [brushes](src/simulation/brush/README.md).
- Support only the current snapshot version, with no migrations or legacy
  aliases. Preserve resolved grid dimensions and restore/validate dependent
  configuration against the target grid. Breaking versus additive changes,
  partial imports, and schema wiring are defined in
  [snapshots](src/state/snapshots/README.md).
- Avoid speculative managers, registries, factories, plugin systems, complex
  inheritance, or generalized abstractions without repeated real use cases.

## UI and code conventions

- Keep components focused on composition, event handling, and user-facing state.
  Keep App.tsx thin, shared state/actions in `src/state`, and controls grouped
  by intent in `src/controls`.
- Use shared named actions for panels, toolbar, keyboard, and pointer input.
  Feature-specific controls can override matching general controls.
- Follow [control conventions](src/controls/README.md) for store-free versus
  connected components, naming, interaction primitives, accessibility, and CSS.
  Generic UI must not import domain state.
- Keep component CSS beside its owner; App.css is for the app shell. Add
  comments for non-obvious GPU behavior, math, or format assumptions.
- Keep the canvas central and viewport-filling, with dismissible, secondary
  controls. Prefer minimal functional surfaces and consistent, sparse
  lucide-react affordances.

## Dependencies

Do not add libraries for convenience or hypothetical needs. Explain the
concrete performance, rendering, platform, or maintainability benefit, why
simple local code is insufficient, and the tradeoff before adding a dependency.

## Development workflow

- The user owns the visible Vite server, normally at http://localhost:5173.
  Do not start, stop, or restart it unless explicitly asked.
- Run browser/UI automation during a review only when explicitly requested.
  A general review/verify/regression request does not authorize browser control.
  If browser checks would materially help, explain what they verify and ask
  permission; continue appropriate non-browser validation meanwhile.
- Run `npm run lint` for significant TypeScript/React changes.
- Run `npm run build` for app wiring, shaders, render state, package changes,
  or other bundling/type-integration changes. Use checks appropriate to the work;
  avoid ritual code tests for documentation-only edits.
- Do not commit unless explicitly asked. Commit on the current branch,
  including main; do not create branches unless asked.
