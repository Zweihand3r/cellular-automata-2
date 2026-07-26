# Volume Simulation

This directory owns the three-dimensional cellular automata path. It is a
separate instrument subsystem, not a display-mode branch inside the existing
two-dimensional `AutomataEngine`.

## Current skeleton

- `VolumeAutomataEngine` owns a separate Three.js renderer, perspective camera,
  orbit controls, and disposable preview resources.
- `volumeAtlasLayout` maps explicit XYZ volume coordinates into tiled 2D atlas
  texels with one tile per Z slice.
- The current deterministic CPU seed is uploaded as an unsigned-byte RGBA
  `DataTexture`.
- `VolumeVoxelPresenter` issues one instanced indexed-cube draw. Its WebGL2
  vertex shader derives XYZ and atlas coordinates from `gl_InstanceID`, samples
  cell state, and collapses dead instances. The fragment shader renders solid
  age-toned cubes with ambient and directional lighting.
- The static atlas verifies canvas lifecycle, resizing, camera interaction,
  state texture sampling, voxel rendering, store updates, and instrument
  switching. It is not yet an automata simulation.
- `useVolumeInstrumentStore` owns only volume-specific preview configuration.
  Transport, rules, state targets, and snapshots should be added here as their
  volume implementations become real.

## Phase 1 decisions

- Use the project's unsigned-byte RGBA state semantics rather than carrying the
  prototype's half-float layout forward:
  - `R`: dead `0`, decaying `1`, alive `255`
  - `G+B`: one packed 16-bit age or decay phase
  - `A`: lineage
- Neighbour count is transient. The supplied prototype description does not use
  its stored neighbour count for rendering, while retaining it would displace
  lineage data.
- Keep the initial supported volume choices at 32³, 48³, and 64³. Larger
  volumes require explicit profiling.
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

## Next vertical slice

The next increment should replace the static `DataTexture` with RGBA8 ping-pong
render targets, add Moore-26 and Von-Neumann-6 rule stepping, and seed the
targets from native 3D noise and sphere modes.
