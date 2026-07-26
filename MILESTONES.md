# Milestones

This file tracks the current feature epic. It is not a project map or a
changelog; Git history owns completed implementation detail. Keep the active
scope, phase boundaries, important decisions, and immediate next work clear.

## Current Epic: 3D Cellular Automata

Status: **Phase 3 in progress**

Goal: add a true volumetric cellular automata instrument alongside the primary
2D Moore-8 instrument. The 3D instrument should reuse the project's mature
rule, seed, lineage, randomization, visual, preset, and control concepts without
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
- Phase 4 completes the core epic. Phase 5 is optional parity and exploration.

### Intended Technical Baseline

- Store the volume in a tiled 2D texture atlas with one tile per Z slice.
- Evolve it with two ping-pong render targets and a fullscreen fragment pass.
- Render one indexed instanced-cube geometry covering every grid position.
- Derive voxel coordinates and atlas UVs from the instance ID in the vertex
  shader; collapse and fragment-discard dead instances.
- Use OrbitControls, depth-tested cubes, an age gradient, ambient illumination,
  and directional lighting.
- Target 48³ and 64³ volumes initially. Larger volumes require profiling.
- Prefer the project's unsigned-byte state contract:
  - `R`: dead `0`, decaying `1`, alive `255`
  - `G+B`: packed 16-bit age or decay phase
  - `A`: lineage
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

## Phase 3: Instrument Identity

Status: **In progress — lineage and modular seed foundations complete**

Purpose: bring the generative identity of the existing instrument into the 3D
mode rather than leaving it as a technical CA demo.

- [x] Add indexed lineages, deterministic all/selected seed assignment, and
  3D neighbour-based lineage inheritance.
- [x] Add lineage identity, selection, tint, and GPU-backed lineage-removal
  controls while keeping the default simulation and display shaders
  lineage-free.
- [x] Add native modular 3D seed sources—noise, sphere, plane bands, lattice,
  and box shell—and reusable seeded RNG pathways.
- [ ] Generalize rule-archetype generation around maximum neighbour count so it
  can serve both 6- and 26-neighbour volume rules.
- [ ] Add 3D-aware rule archetypes and presets where normalized 2D behavior does
  not translate well.
- [ ] Add seed randomizers and visual randomizers.
- [ ] Add composable 3D instrument presets.
- [ ] Add complete 3D transport, grid, rule, seed, lineage, visual, and settings
  control sections.
- [ ] Keep 3D actions and randomization in the volume store while reusing shared
  utilities and control components.

Next increment: generalize rule-archetype generation around maximum neighbour
count, then add the first 3D-aware archetypes for both volume neighbourhoods.

Browser completion checks are deferred until the end of Phase 3. Interim
increments use lint, build, diff checks, and focused user smoke testing.

### Exit Condition

The 3D mode behaves like this project's instrument: it has reproducible
randomization, recognizable rule and seed families, lineage behavior, visual
variation, presets, and a coherent dedicated control surface.

## Phase 4: Persistence And Interaction

Status: **Pending**

Purpose: make the volume instrument reproducible, editable, portable, and
robust across supported hardware.

- [ ] Add volume snapshots containing explicit width, height, and depth.
- [ ] Add volume snapshot import and export with schema and capability
  validation.
- [ ] Add editable slice-plane selection and slice-local cell mutation.
- [ ] Add basic cube and sphere brushes.
- [ ] Reuse preview infrastructure for slice and brush previews where practical.
- [ ] Serialize grid-local volume geometry in voxel coordinates.
- [ ] Report relevant WebGL and volume-size capabilities in the UI.
- [ ] Profile simulation and rendering separately at 48³ and 64³.
- [ ] Tune instance geometry, atlas sampling, pixel ratio, and update timing
  without weakening correctness.

### Exit Condition

Users can save, restore, transfer, and directly edit supported volume states,
and the app reports or gracefully handles hardware and performance limits.

## Phase 5: Optional Parity And Exploration

Status: **Optional**

These features are valuable follow-ups, not blockers for completing the core
3D epic.

- [ ] Render decay and lifecycle phases in the voxel presenter.
- [ ] Add death-lineage behavior.
- [ ] Add image extrusion and other 2D-to-volume seed sources.
- [ ] Add advanced procedural and local volume brushes.
- [ ] Add cutaways, clipping planes, and opacity controls.
- [ ] Explore richer voxel render modes, lighting, and shadows.
- [ ] Revisit volumes larger than 64³ only after profiling.

## Tracker Workflow

- Keep only one current feature epic in this file.
- Mark the active phase and its immediate checklist; avoid daily progress logs.
- Change phase status when its exit condition is satisfied.
- Preserve durable architectural decisions and scope changes here.
- Keep detailed completed work, debugging history, and implementation chronology
  in Git commits.
