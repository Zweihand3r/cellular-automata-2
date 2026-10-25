# Volume Instrument

This directory owns the three-dimensional cellular automata subsystem. The
volume instrument shares product concepts with the primary 2D instrument, but
it is not a display mode or a branch of the 2D simulation engine.

## System Shape

- React and `useVolumeInstrumentStore` own editable instrument configuration
  and command tokens.
- `VolumeAutomataCanvas` converts store state into engine settings and owns the
  React-facing engine lifecycle.
- `VolumeAutomataEngine` owns the Three.js renderer, perspective camera,
  simulation, voxel presentation, and camera controllers.
- `VolumeSimulation` owns live GPU state and mutation passes. Presentation code
  reads the current state texture but never mutates it.
- `VolumeVoxelPresenter` owns disposable geometry, materials, bounds, and
  presentation-only shader uniforms.

The volume store, randomizer store, GPU targets, engine, and controls remain
separate from their 2D counterparts. Shared seed parameters, gradients,
lineage semantics, random utilities, and small UI components are reused where
their behavior genuinely matches.

## Cell-State Contract

Volume state uses unsigned-byte RGBA textures:

- `R = 0`: empty and eligible for birth.
- `R = 255`: alive, counted as a neighbour, and eligible for survival.
- `R = C - 2 ... 1`: refractory countdown states for a Generations rule with
  state count `C`.
- `G+B`: one tagged 16-bit lifecycle value. Codes `0-32767` carry Age and
  codes `32768-65535` carry Trails, including a distinguishable zero phase.
- `A`: indexed lineage ID.

Only living cells participate in neighbour counts and lineage inheritance.
Failed survival starts the refractory countdown when `C > 2`. Refractory cells
block birth until they reach zero, while Trails advance either from death or
from refractory release. Non-looping Trails hold their terminal phase
permanently until rebirth; matching the Background color is not expiry.
Changing `C` immediately normalizes existing countdown states without clearing
the tagged lifecycle value or lineage.

The supported native neighbourhoods are Von Neumann-6 and Moore-26. Cube and
sphere worlds share the same cubic state volume; wrapping is cube-only. CPU and
shader domain tests must remain aligned whenever world geometry changes.

## Simulation Pipeline

`volumeAtlasLayout` maps XYZ coordinates into a tiled 2D texture atlas with one
tile per Z slice. Two RGBA render targets hold the ping-pong state. A fullscreen
fragment pass evolves every valid cell, and the targets swap after each exact
automata step.

The simulation shader is generated for the selected neighbourhood and lineage
strategy. The default path remains lineage-free. Indexed lineage variants are
compiled only when the active configuration requires inheritance data.

Seeds are generated on the CPU, uploaded through a temporary `DataTexture`, and
copied into both ping-pong targets. Clear, world-mask, lineage-removal, and
state-count-normalization operations use isolated fullscreen mutation passes;
the engine never reads live volume state back to the CPU.

Playback uses a requestAnimationFrame accumulator capped at four automata steps
per rendered frame. Pausing clears elapsed time, manual stepping maps to one
pass, and bursts use the shared exact-step runner with the same per-frame cap.

## Voxel Presentation

The presenter issues one indexed instanced-cube draw covering every volume
coordinate. The vertex shader derives XYZ and atlas coordinates from
`gl_InstanceID`, flips traversal per axis to begin at the camera-facing corner,
and fetches the corresponding cell. Invisible instances are clipped in the
vertex shader so the opaque fragment path remains discard-free. No geometry is
rebuilt as cells evolve or as the camera moves.

Presentation composes independent Age, Refractory, and Trails layers over an
independently visible Alive color. Refractory has priority over at-death Trails
while both are visible; after-refractory Trails remain hidden until release.
Layer visibility never changes phase advancement or reseeds the Volume.

Image export reuses this presentation at the current canvas pixel size, hiding
bounds and seed preview without stepping the simulation or updating the camera.
See [canvas image export](../export/README.md) for the shared capture contract.

Cell sizing uses independent Living, Refractory, and Trails profiles. Fixed,
grow, and shrink are available for every profile; Living and Trails also
support pulse. Living follows the Age phase whether it uses Alive or Age color,
Refractory follows countdown progress, and Trails follows its own phase. The
disabled path compiles a dedicated full-cube vertex shader without sizing
uniforms, mode branches, or fill interpolation. Seed Designer preview also uses
that full-cube path. Lighting uses face normals plus ambient and directional
illumination. Lineage tinting is a generated shader variant rather than a
branch in the default material.

## Seeds And Preview

Native seed modules live under `seeding/` and currently cover noise, planes,
lattice, and volumetric shapes. Each module owns its metadata, parameters, cell
evaluation, lineage-slot evaluation, and stochastic behavior.

Seed regions constrain generation locally in voxel coordinates. Stochastic
configurations retain editable seed values; deterministic configurations do not
expose meaningless seed controls. Compact controls apply directly, while the
Seed Designer keeps edits in a temporary preview until Apply.

Designer preview uses a disposable texture and never mutates the live targets.
Its white/grayscale coloring is independent of the active visual composition.
Whole, cutaway, and slice inspection exist only to reveal the proposed volume
seed.

## Rules, Randomization, And Persistence

Volume rules use `B.../S.../C...` notation with `C` limited to `2-256`.
Presets, direct editing, matching, formatting, and random generation all use
the same rule model.

Volume randomization follows the 2D instrument boundary and reuses its visual
family, composition, and dedicated layer generators. Volume keeps a separate
session-only visual generation context, while locks, strategy preferences,
color-link preferences, and reproducible seed values belong to the Volume
randomizer store. Resolution, wrapping, lineages, seed inversion, and camera
configuration remain direct controls.

Current-version typed snapshots store reproducible instrument configuration and
optional resolved grid dimensions, but not live cell textures. Camera mode and
fly tuning are serialized; transient pose, velocity, held keys, and
pointer-lock state are not. Applying a snapshot of the other instrument type
switches the active instrument before restoring its configuration.

## Camera Navigation

Normal navigation (stored as `orbit`) provides rotation, zoom, pan, optional
Auto orbit, and reset. Navigation and projection are separate concepts.
Fly mode uses pointer-lock look plus keyboard thrust. Velocity remains in world
space when the camera turns, while speed, acceleration, and braking control new
movement. Acceleration and braking are expressed relative to maximum speed.
The Fly controller and UI controls are shared with Landscape; instrument state
and camera pose remain independent. See [shared camera navigation](../camera/README.md).

Switching modes preserves the current pose. Leaving Fly clears velocity and
establishes an Orbit target in the current look direction. Camera reset clears
motion and restores the canonical view. Controller disposal releases pointer
lock and removes every document and window listener.

## Performance Envelope

The configurable cubic range is `32³-128³`, with a warning above `80³`.
`48³-64³` remains the comfortable baseline; the upper range is experimental.
Memory, simulation samples, and instance work all grow cubically, and Moore-26
is substantially more expensive than Von Neumann-6.

The renderer caps device pixel ratio at 2. Atlas targets use byte RGBA data,
nearest filtering, no mipmaps, and no depth or stencil buffers. Future tuning
should retain the current state contract and verify real before-and-after gains
rather than adding alternate state pathways. Deferred ideas are recorded in
the [3D volume milestone archive](../../../milestones/3d-volume-instrument.md).

## Extension Map

- `atlas/`: volume dimensions and XYZ-to-atlas addressing.
- `domain/`: shared CPU world-shape tests.
- `engine/core/`: simulation targets, mutation passes, previews, and voxel
  presentation.
- `../camera/`: shared non-React Fly navigation and Orbit handoff helpers.
- `engine/react/`: React lifecycle, playback, and command synchronization.
- `rules/`: volume rule validation and random generation.
- `seeding/`: native patterns, presets, age stamps, and seed-state creation.
- `shaders/`: isolated simulation, mutation, domain, and presentation shaders.

When extending the instrument, preserve the boundaries between store state,
simulation state, and presentation state. Reuse the existing rule, seed,
gradient, lineage, snapshot, and control pathways before adding parallel ones.
