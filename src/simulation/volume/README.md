# Volume instrument

This directory owns native three-dimensional cellular automata, with its own
store, randomizer context, engine, GPU targets, and controls. It shares pure
helpers and product concepts with 2D. Projected 2.5D belongs to the 2D engine.

## Ownership and cell state

| Owner | Responsibility |
| --- | --- |
| [useVolumeInstrumentStore](../../state/useVolumeInstrumentStore.ts) | Configuration and command tokens |
| [VolumeAutomataCanvas](../../app/VolumeAutomataCanvas.tsx), [engine/react](engine/react/) | React lifecycle, state adaptation, playback/commands |
| [VolumeAutomataEngine](engine/VolumeAutomataEngine.ts) | Renderer, simulation, presentation, camera controllers |
| [VolumeSimulation](engine/core/VolumeSimulation.ts) | Live GPU targets and mutation passes |
| [VolumeVoxelPresenter](engine/core/VolumeVoxelPresenter.ts) | Disposable geometry/materials, bounds, presentation uniforms |

The [shared cell contract](../README.md) applies: R is exact empty/alive/
refractory state, G+B tagged Age/Trails, and A indexed lineage. Only alive cells
count or inherit; only empty cells can be born. Refractory blocks birth.
Changing C normalizes countdown without clearing valid phase/lineage.
Layer visibility never gates lifecycle evolution or reseeds.

Native neighbourhoods are Von Neumann-6 and Moore-26. Cube/sphere worlds share
one cubic state volume; Wrap is cube-only. Keep CPU [domain](domain/) and shader
world-shape tests aligned.

## Simulation pipeline

[atlas](atlas/) maps XYZ to tiled 2D RGBA8 textures, one tile per Z slice.
A fullscreen pass evolves valid cells into the spare target, then swaps.
Generate shaders for neighbourhood/lineage strategy; keep the default path
lineage-free.

CPU seeds upload through temporary DataTextures and copy to both targets.
Clear, world-mask, lineage removal, and state-count normalization use isolated
mutation passes. The engine never reads live volume cells back to the CPU.

Playback uses a capped animation-frame accumulator; paused time is discarded.
Manual step is one pass; exact bursts share
[runBurstCommand](../playback/runBurstCommand.ts) and the per-frame cap.
Camera navigation advances once per animation frame, independently of stepping.
The animation frame draws only after steps or camera motion; other changes
render when made, so an idle paused view issues no voxel draws.

## Voxel presentation

One indexed instanced-cube draw covers every coordinate.
Vertex code derives XYZ/atlas UV from gl_InstanceID, traverses from the
camera-facing corner, and clips invisible instances before other vertex work.
Cubes use [camera-facing geometry](../cameraFacingBox.ts): three faces turned
toward the viewer (or the shadow light), so each instance shades half the
vertices of a full cube.
Keep the opaque fragment path discard-free; geometry does not rebuild as cells
evolve or cameras move. Lineage tinting uses generated variants.

Age/Refractory/Trails compose over independently visible Alive color using
[shared precedence](../README.md). Cell sizing has independent Living,
Refractory, and Trails profiles with [shared modes](../README.md#lifecycle-and-presentation).
Sizing off compiles a dedicated full-cube vertex shader without sizing uniforms,
mode branches, or interpolation. Designer also uses full-size cubes with
diagnostic grayscale, overriding ordinary visual composition.
Lighting combines face normals with ambient/directional illumination.
Volume has no Glow, Persistence, or console raw-texture output override.

Shadows default to Off and reuse the shared
[SceneShadowPass](../shadows/SceneShadowPass.ts) with the 2.5D Low/Medium/High
map sizes. Off generates the unshadowed voxel shaders exactly and allocates no
pass or map; keep it that way. On, a depth pass redraws the voxel instances from
the fixed world-space light with the display vertex shader and uniforms, so
casters match visible cells, sizing, and inspection. Shadow dims only the
directional term. The map refreshes at most once per rendered frame after state
or presentation changes, never for camera-only frames.

Ground defaults to Off. [VolumeGround](engine/core/VolumeGround.ts) draws a floor
colored like the 2.5D ground (Background lit in display RGB), so it reads darker
than the backdrop even without shadows. It catches voxel shadows and fades into
the backdrop instead of ending at an edge. Lift lowers the floor by a share of the
volume's height so framing stays on the volume; the fade radius grows with the
shadow's travel. With Shadows on, the shadow map extends only its depth range to
reach the floor; its light-space XY already covers the shadow. The floor never
casts. Off removes the mesh; Seed Designer preview hides it.

Clay defaults to Off and, as in 2.5D, replaces cell, ground, and backdrop colors
with [SCENE_CLAY_COLOR](../../constants/scene.ts) while retaining palette
configuration. Its voxel shader variant skips gradient and lineage color work;
palette shaders are unchanged. Seed Designer preview keeps its diagnostic
colors. [volumeBackdrop.ts](engine/core/volumeBackdrop.ts) resolves the clear
color that the ground fades into.

[Image export](../export/README.md) uses current camera/visuals, omits bounds and
seed preview, and never steps or advances navigation. Video recording hides the
same overlays for its whole duration while playback and navigation continue.

## Seeds, rules, and state

[seeding](seeding/) provides noise, planes, lattice, and shapes. Modules own
metadata, parameters, cell/lineage-slot evaluation, and stochastic behavior.
Shared seed regions use voxel dimensions/offsets. Deterministic modes hide
irrelevant seed fields. Compact edits can apply directly; Designer previews
remain separate until Apply. Whole/cutaway/slice inspection reveals proposed
seed data without mutating live targets.

[rules](rules/) owns native B/S/C generation/validation; C is 2..256.
[Shared rule contracts](../rules/README.md) cover catalogue identity and origin.
[Volume randomization](../../state/volumeRandomizer/) applies rule, seed, and
visual patches with its own strategies/locks/context, reusing
[visual generation](../../visual/README.md). Resolution, Wrap, lineage
configuration, and inversion remain direct controls.

[Snapshots](../../state/snapshots/README.md) store portable configuration and
optional resolved grid dimensions, excluding live cells and transient poses.
Restoration uses the shared application boundary and selects the family.

## Navigation and performance

[Shared camera navigation](../camera/README.md) owns Orbit/flight handoffs,
hold-right-button flight, pointer lock, input cleanup, and transitions. Volume adds Auto orbit and its
own framing/pose. Navigation settings are serialized; motion and pose are not.

Resolution is cubic and grows memory/sampling/instance work cubically. Current
limits are in [volumeDefaults.ts](../../constants/volumeDefaults.ts); 48³–64³
is the practical baseline, with warnings/experimental upper sizes. Moore-26
costs substantially more than Von Neumann-6. Shadows add one more instanced
voxel draw on frames where cells change. Device pixel ratio is capped at 2;
atlas textures use nearest filtering, no mipmaps/depth/stencil.
Preserve these contracts and measure representative before/after performance
when tuning; extend existing paths before adding alternate state systems.
