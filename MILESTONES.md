# Milestones

This file tracks the current feature epic. It is not a project map or a
changelog; Git history owns completed implementation detail. Keep the active
scope, phase boundaries, important decisions, and immediate next work clear.

## Current Epic: 3D Cellular Automata

Status: **Phase 6 in progress**

Goal: add a true volumetric cellular automata instrument alongside the primary
2D Moore-8 instrument. The 3D instrument should reuse the project's mature
rule, seed, lineage, randomization, visual, and control concepts without
coupling its simulation engine or live state to the 2D engine.

The target presentation is a lit voxel volume: living cells render as solid
instanced cubes with depth, face normals, age color, and directional lighting.
Point sprites are not the intended renderer.

### Scope Boundaries

- The 2D instrument remains the primary experience.
- The 3D instrument owns a separate store, engine, GPU targets, and controls.
- Switching instruments may recreate GPU state; seamless live-state transfer is
  not required.
- Share configuration models, randomization logic, state semantics, and small UI
  components where they fit. Do not branch the 2D engine into a volume engine.
- Projected 2D heightfields and history stacks are a separate future presenter,
  not part of this epic.
- Phase 6 completes the core epic. Phase 7 is optional parity and exploration.

### Intended Technical Baseline

- Store the volume in a tiled 2D texture atlas with one tile per Z slice.
- Evolve it with two ping-pong render targets and a fullscreen fragment pass.
- Render one indexed instanced-cube geometry covering every grid position.
- Derive voxel coordinates and atlas UVs from the instance ID in the vertex
  shader; collapse and fragment-discard dead instances.
- Use OrbitControls, depth-tested cubes, an age gradient, ambient illumination,
  and directional lighting.
- Target 48³ and 64³ volumes initially. Larger volumes require profiling.
- Use the project's unsigned-byte RGBA state targets with a volume-specific
  Generations contract:
  - `R`: empty `0`, alive `255`, and a refractory countdown from `C - 2`
    through `1`
  - `G+B`: packed 16-bit live age; 3D refractory state is rule data in `R`,
    not the 2D visual decay phase
  - `A`: lineage
- Only `R = 255` participates in neighbour counts. Only `R = 0` is eligible
  for birth; refractory cells block birth until they return to empty.
- Treat neighbour count as transient simulation data unless the prototype audit
  identifies an essential visualization that requires storing it.

## Phase 1: Prototype Audit And Isolated Skeleton

Status: **Complete**

Purpose: understand the working prototype, establish the isolation boundary,
and create the smallest correct host for a volume engine before implementing
the CA kernel.

### Completed

- [x] Captured the prototype architecture: tiled atlas state, half-float
  ping-pong stepping, CPU seed upload, instanced cubes, age-gradient color,
  directional lighting, and a capped frame accumulator.
- [x] Added a top-level `2d | 3d` instrument-mode router.
- [x] Added a separate volume instrument store.
- [x] Added `VolumeAutomataCanvas` and an independently disposable Three.js
  engine lifecycle.
- [x] Added 3D-specific panel routing and basic placeholder controls.
- [x] Prevented 2D simulation shortcuts from mutating hidden 2D state in 3D
  mode.
- [x] Established that projected 2D should remain a presenter over the 2D
  engine.

### Completion Checks

- [x] Audited the supplied prototype architecture: atlas addressing, ping-pong
  shader passes, seed upload, instanced cube rendering, lighting, resource
  recreation, and runtime timing. A future source-to-source comparison is
  optional, not a Phase 1 blocker.
- [x] Confirmed from the supplied rendering description that stored neighbour
  count is not required by the prototype's voxel presentation.
- [x] Locked the volume state texture to the shared unsigned-byte RGBA contract.
- [x] Replaced the temporary point-sprite preview with the correct static,
  atlas-driven instanced-cube presenter.
- [x] Verified solid voxel faces, occlusion, age coloring, directional lighting,
  manual and automatic orbit, camera reset, viewport resizing, voxel recoloring,
  reseeding, 2D/3D resource recreation, and 32³–64³ rendering behavior in the
  browser without WebGL warnings or errors.
- [x] Removed the unprofiled 96³ option from the Phase 1 controls.

### Exit Condition

The app can enter and leave an isolated 3D instrument that renders a static,
seeded atlas as a recognizable lit voxel volume. The 2D engine remains
unchanged, and the volume engine is ready to receive ping-pong simulation
targets.

## Phase 2: Working Vertical Slice

Status: **Complete**

Purpose: produce the first playable, GPU-evolved 3D cellular automata loop.

- [x] Add atlas layout and 3D-coordinate-to-atlas addressing utilities.
- [x] Add isolated RGBA ping-pong volume targets and a seed-copy pass.
- [x] Add the fullscreen volume simulation shader.
- [x] Support Von Neumann-6 and Moore-26 neighbourhoods.
- [x] Support configurable birth and survival masks and optional world wrapping.
- [x] Add fixed 48³ and 64³ volume choices with safe resource recreation.
- [x] Add CPU-generated 3D noise and sphere seeds.
- [x] Add play, pause, configurable steps per second, exact manual stepping,
  clear, and reseed.
- [x] Use a frame accumulator capped at four simulation steps per rendered
  frame.
- [x] Add mono and age-gradient voxel coloring.
- [x] Keep orbit, zoom, pan, bounding-box, and camera-reset behavior.

### Completion Checks

- [x] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [x] Confirm both volume shaders compile without WebGL warnings or errors.
- [x] Confirm play, pause, speed changes, exact manual stepping, clear, noise
  reseeding, and deterministic sphere reapplication in the browser.
- [x] Confirm both neighbourhoods, editable rule masks, and wrapping evolve the
  volume.
- [x] Confirm 48-cubed and 64-cubed resource recreation, mono/age color
  switching, orbit, zoom, pan, and camera reset in the browser.

### Exit Condition

A user can seed, run, pause, step, clear, and reseed a lit 48³ or 64³ voxel CA
using either native 3D neighbourhood, with stable resource recreation and no
dependency on the 2D live engine.

## Phase 3: Control Surface Parity

Status: **Complete**

Purpose: make the supported 3D instrument capabilities feel like a coherent
counterpart to the 2D control surface. Match its organization, interaction
patterns, summaries, and direct editing affordances without requiring identical
features or screen counts.

- [x] Add indexed lineages, deterministic all/selected seed assignment, and
  3D neighbour-based lineage inheritance.
- [x] Add lineage identity, selection, tint, and GPU-backed lineage-removal
  controls while keeping the default simulation and display shaders
  lineage-free.
- [x] Add modular 3D counterparts for noise, planes, lattice, and shape seeds,
  plus reusable seeded RNG pathways.
- [x] Establish dedicated Simulation, Volume, Rule, Seed, Lineage, Visual, and
  Settings sections backed only by the volume store.
- [x] Reuse the shared panel shell, collapsible sections, parameter controls,
  color controls, settings, docking behavior, and explicit action conventions.
- [x] Add a small named rule-preset set for both native 3D neighbourhoods while
  preserving direct birth/survival mask editing.
- [x] Add seed inversion and supported seed age-stamp controls using the shared
  seed semantics, live compact editing, and explicit Designer Apply behavior.
- [x] Add direct age-length, age-loop, and age-gradient controls for the current
  age presentation without pulling decay/lifecycle rendering into this phase.
- [x] Finish supported toolbar actions, shortcut coverage, help text, summaries,
  responsive layout, and disabled states to the standard of the 2D panel.
- [x] Keep every 3D action in the volume store while reusing small shared
  components and utilities where behavior genuinely matches.

Control parity means parity of intent for supported 3D capabilities. Draw,
Snapshots, image seeding, decay/lifecycle presentation, and other systems
scheduled for later phases are not Phase 3 blockers.

### Completion Checks

- [x] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [x] Confirm named presets and direct custom masks for both Moore-26 and Von
  Neumann-6.
- [x] Confirm live compact seed edits, non-mutating Designer previews,
  inversion, shared age stamps, and stochastic rerolls.
- [x] Confirm noise, planes, lattice, and shape seeds at 64-cubed.
- [x] Confirm age-gradient editing, timing presets, length changes, looping,
  mono/age shortcuts, and live playback.
- [x] Confirm lineage and lineage-free shader variants, selected-lineage
  stamping, deletion, and 2D/3D engine recreation.
- [x] Confirm toolbar and keyboard actions, shortcut help, disabled manual-step
  states, and the 360px responsive layout.
- [x] Confirm browser and WebGL diagnostics remain clean throughout.

### Exit Condition

The 3D home panel provides a coherent direct-control counterpart for every
currently supported volume capability: transport, volume/camera, rules, seeds,
lineages, visuals, settings, toolbar actions, and shortcuts.

Next phase: Phase 4 brings the supported 3D randomizer workflow in line with
the 2D instrument.

## Phase 4: Randomization Parity

Status: **Complete**

Purpose: match the 2D generative exploration workflow for capabilities already
supported by the 3D instrument. Volume-only configuration stays under direct
manual control.

- [x] Generalize rule-archetype generation around maximum neighbour count so it
  can serve both 6- and 26-neighbour volume rules.
- [x] Add 3D-aware rule archetypes where normalized 2D behavior does not
  translate well.
- [x] Add volume rule, seed, and visual randomizers.
- [x] Match the 2D full-instrument mutation boundary: randomize only rule, seed,
  and visual state.
- [x] Match the 2D action bar, focus controls, section order, lock controls,
  reset actions, and Randomize/Randomize All behavior.
- [x] Keep volume resolution, wrapping, lineage configuration, and seed
  inversion outside randomization.
- [x] Add a dedicated volume randomizer screen using the shared 2D
  presentation components where behavior matches.
- [x] Keep randomizer state and actions isolated from the 2D instrument while
  sharing generators and lock utilities where their semantics match.
- [x] Preserve editable seed values and locked-seed keep/reapply behavior.

### Completion Checks

- [x] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [x] Confirm native and volume-specific rule archetypes produce valid masks
  for both Moore-26 and Von Neumann-6.
- [x] Confirm section and full-instrument randomizers, persisted rule/seed/visual
  locks, and the explicit Randomize All override.
- [x] Confirm neither Randomize nor Randomize All changes resolution, wrapping,
  lineage configuration, or seed inversion.
- [x] Confirm locked-seed keep-volume and reapply-seed behavior.
- [x] Confirm the dedicated randomizer screen, toolbar action, `R` shortcut,
  shortcut help, and 360px responsive layout.
- [x] Confirm the shared presentational controls do not regress the 2D
  randomizer and browser/WebGL diagnostics remain clean.

### Exit Condition

The 3D mode can create reproducible, recognizable variations through native
rule, seed, visual, and full-instrument randomization without coupling its live
state to the 2D instrument or mutating volume-only manual configuration.

Next phase: Phase 5 adds true multistate Generations rules while preserving the
current two-state rule behavior.

## Phase 5: 3D Generations And State-Based Rules

Status: **Complete**

Purpose: extend the volume rule model from two-state birth/survival automata to
true Generations rules. Refractory states are simulation states that delay
rebirth, not visual decay frames.

Use conventional
[Generations semantics](https://conwaylife.com/wiki/Generations) and
[Softology's corrected 3D behavior](https://softologyblog.wordpress.com/2019/12/28/3d-cellular-automata-3/):
only living cells count as neighbours or follow survival rules.

- [x] Add state count `C` (`2–256`) to volume rules, presets, formatting, and
  matching. Preserve all existing rules as `C2`.
- [x] Encode `R` as empty `0`, alive `255`, and refractory countdown
  `C - 2 → … → 1 → 0`.
- [x] Allow birth only from empty cells, apply survival only to living cells,
  and exclude refractory cells from neighbour counts and lineage inheritance.
- [x] Keep `G+B` for live age and keep seed, clear, mutation, and lineage paths
  aligned with the new R-channel states.
- [x] Clamp existing refractory countdowns when `C` changes while preserving
  living cells.
- [x] Render only `R = 255` by default; keep refractory shading outside this
  phase.
- [x] Add a States control, `B…/S…/C…` formatting, and researched multistate
  presets for Moore-26 and Von Neumann-6.
- [x] Extend the hybrid rule generator to generate or preserve compatible
  state counts while retaining two-state output.

### Completion Checks

- [x] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [x] Confirm `C2` behavior remains unchanged for both neighbourhoods.
- [x] Confirm `C5` follows `255 → 3 → 2 → 1 → 0` after failed survival.
- [x] Confirm refractory cells do not count, survive, or become reborn.
- [x] Confirm state-count changes, presets, and generated rules remain valid.
- [x] Confirm all shader variants compile cleanly and refractory cells remain
  visually collapsed.

### Exit Condition

The 3D instrument can author, randomize, and run compatible two-state rules and
true multistate Generations rules while rendering only living cells by default.

Next phase: Phase 6 adds volume persistence, alternate camera navigation, and
focused performance tuning.

## Phase 6: Persistence And Interaction

Status: **In Progress**

Purpose: make the volume instrument reproducible, portable, comfortable to
explore, and responsive at practical volume sizes.

- [x] Add typed 2D and 3D instrument snapshots with optional resolved grid
  dimensions. Keep live cell and voxel textures outside the snapshot schema.
- [x] Add validated clipboard and console import/export with automatic
  instrument switching.
- [x] Add a dedicated Camera section and move the existing orbit-camera
  controls out of Grid.
- [x] Add a toggleable first-person fly camera with pointer look, keyboard
  movement, and compact speed and acceleration controls.
- [x] Keep Orbit and Fly mode transitions predictable and expose the active
  mode through the Camera section and a toolbar toggle.
- [ ] Tune instance geometry, atlas sampling, pixel ratio, and update timing
  using lightweight before-and-after checks at representative resolutions.

### Exit Condition

Users can save, restore, and transfer volume configurations, explore them with
either orbit or fly navigation, and run practical volume sizes responsively.

## Phase 7: Optional Parity And Exploration

Status: **Optional**

These features are valuable follow-ups, not blockers for completing the core
3D epic.

- [ ] Add optional refractory-state inspection using slices, cutaways, or
  state-aware shading while keeping alive-only rendering as the default.
- [ ] Add death-lineage behavior.
- [ ] Add image extrusion and other 2D-to-volume seed sources.
- [ ] Add slice-local or camera-directed volume brushes and advanced
  procedural stamps.
- [ ] Add cutaways, clipping planes, and opacity controls.
- [ ] Explore richer voxel render modes, lighting, and shadows.
- [ ] Reassess the experimental upper resolution range after focused tuning.

## Tracker Workflow

- Keep only one current feature epic in this file.
- Mark the active phase and its immediate checklist; avoid daily progress logs.
- Change phase status when its exit condition is satisfied.
- Preserve durable architectural decisions and scope changes here.
- Keep detailed completed work, debugging history, and implementation chronology
  in Git commits.
