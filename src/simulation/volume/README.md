# Volume Simulation

This directory owns the three-dimensional cellular automata path. It is a
separate instrument subsystem, not a display-mode branch inside the existing
two-dimensional `AutomataEngine`.

## Current vertical slice

- `VolumeAutomataEngine` owns a separate Three.js renderer, perspective camera,
  orbit and pointer-lock fly controls, volume simulation, and disposable
  presentation resources. Fly velocity remains world-space while pointer look
  changes the direction of new thrust.
- `volumeAtlasLayout` maps explicit XYZ volume coordinates into tiled 2D atlas
  texels with one tile per Z slice.
- Cube and sphere worlds share that cubic atlas. A common CPU/GPU domain test
  clips seeds, excludes out-of-domain neighbours, and permanently masks removed
  cells when the world shape changes. Wrapping remains cube-only.
- `VolumeSimulation` owns two unsigned-byte RGBA render targets, a fullscreen
  seed-copy pass, and a generated fullscreen automata pass. The presenter never
  owns or mutates simulation state.
- CPU-generated 3D seed modules describe their own parameters, cell
  evaluation, lineage assignment, and stochastic behavior. Noise, planes,
  lattice, and shape are the native modules; their output is uploaded
  as a `DataTexture` and copied into both ping-pong targets.
- Indexed lineages reuse byte IDs `0–7`. Seed assignment can distribute all
  active lineages or stamp the selected lineage, while newborn cells inherit a
  deterministic random living neighbour's lineage.
- `VolumeVoxelPresenter` issues one instanced indexed-cube draw. Its WebGL2
  vertex shader derives XYZ and atlas coordinates from `gl_InstanceID`, samples
  the active target directly, and classifies alive, refractory, and empty
  states without rebuilding geometry. Fixed, grow, shrink, and pulse mappings
  can interpolate living voxel fill from normalized age. Refractory voxels use
  the normal voxel fill without state-driven resizing. The fragment shader
  renders solid Mono, Age, Lifecycle, or Refractory cubes with ambient and
  directional lighting, with an indexed-lineage color variant when lineage
  tinting is active. The volume-edge indicator is a separate presentation
  object whose visibility can be changed without rebuilding the volume.
- `useVolumeInstrumentStore` owns volume transport, world shape, cubic
  resolution, native 3D rule masks, wrapping, seed configuration, visual and
  camera configuration, and command-token actions independently of the 2D
  store. Snapshots retain the camera mode and tuning, but not transient pose,
  velocity, held keys, or pointer-lock state.
- Playback uses a requestAnimationFrame accumulator capped at four automata
  passes per rendered frame. Pausing clears elapsed time; a manual step maps to
  exactly one pass. Bursts reuse the shared exact-step runner but use the same
  four-pass frame cap to keep high-resolution volumes responsive.

## Phase 1 decisions

- Use the project's unsigned-byte RGBA state semantics rather than carrying the
  prototype's half-float layout forward:
  - `R`: empty `0`, alive `255`, and volume-rule refractory countdown states
    `C - 2` through `1`
  - `G+B`: one packed 16-bit live-age phase
  - `A`: lineage
- Neighbour count is transient. The supplied prototype description does not use
  its stored neighbour count for rendering, while retaining it would displace
  lineage data.
- Keep the cubic resolution range at 32³–128³. The live integer control
  includes both odd and even dimensions and warns above 80³; the upper range
  remains experimental until focused tuning is complete.
- Use a real voxel presenter. Point sprites and impostors are not the visual
  target.

## Boundaries

- Keep the existing 2D engine and store free of volume-specific branches.
- Share cell-state encoding, phase packing, indexed-lineage semantics, visual
  gradients, random utilities, and small control components where practical.
- Give volume grids explicit width, height, and depth. Do not derive their
  dimensions from 2D canvas cell size.
- Treat projected 2D heightfields and history stacks as presenters over the 2D
  engine, not as volume simulation modes.
- Switching instruments may recreate GPU state. Exact live-state continuity is
  not part of the initial volume path.

## Prototype audit

The supplied prototype description establishes:

1. A tiled 2D atlas with half-float ping-pong render targets and fullscreen
   fragment-shader evolution.
2. Von Neumann-6 and Moore-26 neighbourhoods with configurable birth/survival
   masks and optional wrapping.
3. CPU-generated seeds uploaded through a `DataTexture`.
4. One cube instance per grid position, state lookup in the vertex shader, and
   age-gradient color with directional lighting.
5. A practical initial ceiling of 64³.
6. An animation-frame accumulator capped at four simulation steps per rendered
   frame, plus exact manual stepping.

This architecture audit is sufficient for the isolated skeleton and Phase 2
plan. A source-level comparison remains an optional reference once the prototype
path is available, especially for exact atlas edge behavior and performance
measurements; it is not a Phase 1 requirement.

## Phase 2 verification

Phase 2 passes lint, type checking, the production build, and browser
verification. Both generated neighbourhood shaders compile without WebGL
warnings or errors. Transport, exact manual stepping, wrapping, editable rule
masks, noise and sphere seeds, 48-cubed/64-cubed recreation, color modes,
camera interaction, and 2D/3D disposal and recreation have been exercised
successfully.

## Phase 3 lineage foundation

- The volume store owns its own lineage identities, selected lineage, seed
  stamp mode, tint strength, and mutation tokens.
- Default simulation and voxel display shaders remain lineage-free. Generated
  indexed variants are compiled only while multiple lineages or lineage color
  presentation are active.
- The simulation samples each 3D neighbour once per pass and uses those samples
  for both rule counts and lineage inheritance.
- Deleting a lineage runs an isolated fullscreen mutation pass so cells carrying
  the removed ID cannot remain visible or propagate it.
- Browser verification covers multi-lineage noise seeds, selected-lineage
  stamps, manual evolution, lineage deletion, both neighbourhood shaders,
  lineage-free fallback, and 2D/3D engine recreation without WebGL warnings.

## Phase 3 seed foundation

- `volumeSeedPatterns` is the volume-specific seed registry. Each native module
  owns its metadata, parameter definitions, cell evaluator, and lineage-slot
  evaluator without branching the engine or store for individual patterns.
- Volume noise uses a dedicated XYZ-aware pathway over the shared deterministic
  seed hash, with an independent salt channel for distinct seeded uses.
- Seed parameter defaulting and clamping are shared with the 2D seed system,
  and the volume panel reuses `SeedParameterControls`.
- Compact seed controls mirror the 2D instrument: direct changes apply
  immediately, slider interactions pause and resume playback, and stochastic
  configurations expose reroll behavior.
- The 3D Seed Designer keeps parameter edits as a temporary preview until
  Apply. It presents the draft through a disposable texture without mutating
  the simulation targets, uses the same visual-independent white/grayscale
  preview palette as 2D, and provides whole, cutaway, and slice inspection.
- Noise supports independent cells and broad volumetric clusters. Planes
  supports diagonal XYZ slabs and axis-aligned XZ, YZ, and XY layers. Lattice
  supports rod scaffolds and checkered blocks, while Shape maps the 2D
  thickness/gap model onto box, octahedron, and ellipsoid volumes.
- Browser verification covers noise, planes, lattice, and shape controls; live
  compact edits; non-mutating Designer previews; stochastic rerolls; preview
  inspection; 2D parity; and clean browser/WebGL diagnostics.
- Seed presets generate non-empty, non-full masks across the supported modes,
  including filled, shell, and concentric shape configurations.

## Phase 3 control surface completion

- Native presets are scoped to Moore-26 and Von Neumann-6. Selecting a preset
  copies its masks into the volume store; direct count edits return the rule to
  a custom state.
- Volume seeds support inversion and the shared none, random, directional,
  diagonal, and radial age-stamp semantics. Compact controls apply live while
  the Designer retains draft changes until Apply.
- A random age stamp makes an otherwise deterministic seed configuration
  stochastic, so its editable seed value and reroll action remain available.
- The age presenter uses the shared compiled-gradient model and normalized
  phase contract. Age length and looping update future simulation passes while
  gradient stop edits update presentation without resetting live volume state.
- The volume panel now provides direct controls, summaries, quick actions,
  shortcuts, help, disabled states, and narrow-screen behavior for every
  capability supported in the current phase.
- Consolidated browser verification covers both neighbourhood and lineage
  shader variants, all native seeds, 64-cubed recreation, seed/age controls,
  transport, shortcuts, responsive layout, and 2D/3D recreation without
  browser or WebGL warnings.

## Phase 4 randomization parity

- `useVolumeRandomizerStore` owns persisted rule, seed, and visual locks,
  archetype choices, seed-lock behavior, and section/full-instrument
  randomizer actions. It is independent of the 2D randomizer store.
- Shared rule generation now accepts an explicit maximum neighbour count.
  Native rule families remain available, while Crystal, Filament, and Cloud
  provide volume-aware profiles for both 6- and 26-neighbour rules.
- The volume rule generator keeps those procedural families but calibrates
  them with neighborhood-specific preset anchors. Their original count shapes
  are projected into the researched Moore-26 and Von Neumann-6 ranges, then
  bounded jitter, additions, removals, and occasional exact presets preserve
  variety without treating extrapolated rules as published presets.
- Rule, seed, and visual randomizers write through the direct volume instrument
  state path. Full-instrument randomization uses the same three-domain boundary
  as the 2D instrument.
- Seed rolls now mirror the 2D preset-anchor model: they start from native
  presets, mutate only half of rolls, keep offsets centered unless one bounded
  axis-offset mutation is selected, and use the same age-stamp weighting.
- Resolution, wrapping, lineage configuration, and seed inversion remain
  manual controls. Neither Randomize nor Randomize All mutates them.
- Randomize respects the supported locks. Randomize All ignores those locks
  without expanding the set of randomized domains.
- A locked seed may keep the current live volume or reapply its reproducible
  configuration after other randomized changes.
- The dedicated 3D randomizer matches the 2D action bar and Rule, Seed, Visual
  section structure while presenting the volume instrument's native
  neighbourhoods, seed modes, and age shading.
- The home panel, dedicated screen, toolbar Shuffle action, and `R` shortcut
  expose the same randomizer operations without routing through the 2D store.

## Phase 5 state-based rules

- Volume rules use `B…/S…/C…` notation with `C` limited to 2–256. Existing
  presets remain two-state `C2` rules, alongside researched multistate presets
  for Moore-26 and Von Neumann-6.
- Living cells are byte `255`; failed survival starts the refractory countdown
  at `C - 2`. Refractory cells decrement to `0`, cannot be born or survive, do
  not count as neighbours, and do not contribute to lineage inheritance.
- Mono and Age presentation recognize only byte `255` as visible. Lifecycle
  and Refractory presentation also expose countdown bytes `C - 2` through `1`
  as full-size opaque voxels, normalized across a dedicated refractory
  gradient. Refractory cells retain lineage identity until they become empty.
- Changing `C` immediately clamps live refractory states to the new range.
  Seeds still write only alive or empty cells, and `G+B` remains dedicated to
  live age.
- The hybrid rule generator samples both two-state and multistate research
  anchors while preserving the existing rule-archetype variety.

## State-based visual presentation

- Refractory duration belongs exclusively to rule state count `C`; the visual
  system has no independent length or loop setting.
- Lifecycle colors living cells with the age gradient and refractory cells
  with the state gradient. Refractory uses a fixed alive color plus the same
  state gradient. Mono and Age preserve the original alive-only presentation.
- `C2` keeps Lifecycle and Refractory configurable but has no intermediate
  states to draw. Lifecycle therefore matches Age, while Refractory draws only
  its alive color until a `C3+` rule is selected.
- Gradient stops are control points distributed over the available refractory
  states. The first countdown state samples the gradient start and state `1`
  samples its end; the single refractory state in `C3` samples the end.
- Standalone Refractory randomization uses state-aware Flow, Echo, and Stain
  structures. Their internal palette choices stay relative to the background,
  keep every sampled state visible, and coordinate the live color with the
  first refractory state. Lifecycle generation remains independently paired.
- Seed Designer preview remains visual-mode-independent and alive-only.
