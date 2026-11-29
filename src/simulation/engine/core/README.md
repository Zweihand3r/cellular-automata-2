# Spatial presentation and GPU passes

These passes belong to the [2D engine](../README.md). They read shared
simulation data; surface maps, shadows, and atmosphere are presentation caches,
not additional automata state. Shader source stays under
[simulation/shaders](../../shaders/).

## Responsibilities

| Owner | Responsibility |
| --- | --- |
| [EngineTargets.ts](EngineTargets.ts), [EngineMaterials.ts](EngineMaterials.ts) | State/effect targets and generated fullscreen materials |
| [EngineResources.ts](EngineResources.ts) | Renderer, active presentation, shared draw helpers, camera coordination |
| [SurfacePresenter.ts](SurfacePresenter.ts) | Plane columns/landscape and ground resources |
| [SurfaceMapPass.ts](SurfaceMapPass.ts) | Decoded lifecycle heights and optional blended colors |
| [SceneShadowPass.ts](../../shadows/SceneShadowPass.ts) | Shared depth map using the displayed geometry/vertex shader (also used by Volume) |
| [PlanetPresenter.ts](PlanetPresenter.ts) | Plain globe, raised-surface integration, atmosphere and mood maps |
| [PlanetSurface.ts](PlanetSurface.ts) | Planet Cityscape/Landscape resources |

Simulation, seed, brush, grid/state-count/lineage mutations, previews, and region
outlines remain isolated passes. They use the [shared byte contract](../../README.md);
regional uniforms come from [ruleSplitUniforms.ts](ruleSplitUniforms.ts).

## Heights and surfaces

[surfaceHeight.ts](../../shaders/surfaceHeight.ts) decodes Living, Refractory,
and Trails heights with the same visibility, precedence, onset, and regional C
as composed color. Profiles reuse shared sizing curves and
[profile modes](../../README.md#lifecycle-and-presentation). Heights are measured
in cell widths over zero to 32. Terminal Trails with nonzero minimum height
remain visible until rebirth/clearing.

Plane Cityscape has one instanced box per cell, fixed full-cell footprints,
anchored at y=0. Zero-height columns are clipped before other vertex work.
Boxes use [camera-facing geometry](../../cameraFacingBox.ts): three faces that
turn toward the viewer (or the shadow camera), halving vertex work. Landscape is a connected
surface, even at zero smoothing. Its height map packs a decoded 16-bit height
in RG of an RGBA8 target; a separable Gaussian filter uses alternating targets.
Decode heights before filtering/interpolating: never smooth packed bytes or
simulation data. Zero active smoothing skips filters.

Plane samples clamp at the finite grid border regardless of simulation Wrap.
Mesh density is bounded to two segments per cell and 512 on the longer edge,
independent of smoothing. Normals use decoded height differences in world-cell
units; perimeter skirts close to y=0, including at zero platform padding.
Evaluate derivatives before discarding zero-height fragments.

Planet Cityscape uses one radially extruded tile per cell, with latitude/
longitude corners that narrow toward poles. Caps are flat; zero-height caps
retain the base globe. Polar rows retain full heights. There is no cell
aggregation or instance cap, so large grids cost more geometry than Landscape.
Its height resolve uses the same lifecycle interpretation without smoothing.

Planet Landscape displaces a bounded sphere. One height unit is one latitude
cell's angular width, PI/rows, on the unit sphere. Height/color filtering wraps
longitude and clamps latitude independently of simulation Wrap. Displacement
fades across the first/last latitude cell so pole vertices meet. Normals follow
displaced-position differences; mesh density is capped at 512 on either axis.
The whole grid maps to longitude/latitude at any aspect; 2:1 is only a grid
suggestion and does not change simulation topology.

Plain Planet is an unlit composed-texture sphere with no terrain or shadow
targets. Changing form/surface preserves simulation and independent camera
poses. Camera framing and navigation live in
[SceneCameraController.ts](../controls/SceneCameraController.ts) and
[camera documentation](../../camera/README.md).

## Palette blending and Clay

Landscape supports Unblended, Auto blend (follows height smoothing), and Custom
blend (independent remembered amount). Color is weighted by decoded height in
linear RGB; zero-height cells contribute none. Resolve and both filters write
height plus normalized color attachments together. Stored colors are display
RGB and decoded for each blend. Height-map BA holds a separate 16-bit color
contribution height so geometry and color smoothing stay independent.

Final sampling also interpolates linear RGB with contribution weights, falls
back to Background for empty neighborhoods, and fades toward Background over
the first half-cell of height. Separate radii share height reads and add no
draws. Unblended, Clay, and raw output use height-only targets.

Clay replaces raised cell, ground, backdrop, and fog colors while preserving
the composed texture and palette configuration. It applies no extra pass and
is inactive for Plain/raw output. Black background overrides the backdrop and
Endless fog independently, preserving ground and low-terrain base colors.
UI state transitions are documented under [Scene controls](../../../controls/sections/scene/README.md).

## Ground, lighting, and shadows

Plane Ground supports Off, Platform, and Endless. Platform is a closed slab
whose top is y=0; thickness extends downward and padding beyond each grid edge.
Units are cell widths, independent of grid dimensions or animated heights.
Endless is camera-following ground over a finite simulation, with view-depth
fog fading ground, cells, and outlines into the backdrop before far clipping.
Ground is one mesh/draw; a depth offset avoids coincident-surface artifacts.
Region outlines use the same finite-grid layout/aspect on ground and surfaces.

[sceneLighting.ts](../../shaders/sceneLighting.ts) shares fixed-sun lighting
in display RGB: 48% ambient plus 52% sun × shadow. Night changes the ambient
floor/desaturation/cool tint on the unlit side, preserving the day-side look.
On Planet, local sun height comes from cell-center direction for columns and
sphere direction for Landscape. It controls day/night and suppresses direct
sun below the local horizon even with cast Shadows Off.

Shadows use one fixed-direction depth map, from the pass Volume shares. Quality
changes resize it within device limits without changing shader variants. Fit it
to finite grid/height bounds, including filter padding; surrounding ground
extends depth coverage along light rays without expanding map XY to the whole
floor.
Receiver-plane depth comparisons and texel-scaled capped offsets avoid stripes
and detached shadows. Evaluate derivatives before divergent bounds/discard
branches and use finite fallbacks for degenerate receivers.

Shadow depth passes share surface geometry, uniforms, and generated vertex
shader, including regional heights and zero-height discard. Off releases the
map and compiles out shadow transforms/sampling. Fog code is generated only for
composed Endless output. Raw output skips lighting, shadows, Clay, and fog.

## Planet atmosphere

Atmosphere is a per-pixel traced shell, drawn with back faces after the planet,
without depth testing, using ordinary alpha blending. Ray/sphere intersections
and exponentially thinning density produce opacity; the squared haze envelope
concentrates it near the surface. Presets live in
[PLANET_ATMOSPHERE_SHAPES](../../../constants/scene.ts).

Air rests on local averaged terrain height, or unit radius for Plain. Exclude
the solid ground interior. Blend far-side air smoothly across the terrain band
while keeping near-side integration independent; a hard ground switch or
changing near-side sample spacing introduces rings.

Color/height come from two grid-space fullscreen passes in
[planet.ts](../../shaders/planet.ts): area-average cells into a mipmapped source,
then average overlapping longitude/latitude tiles. RGB is linear color; alpha
is decoded height relative to the configured maximum. Respect surface-kind
colors, zero-height Background, and Clay. Decode packed heights before
averaging. Longitude wraps; footprints widen toward poles and cover full polar
caps, preventing aliasing and pole streaks. No camera capture or displaced
sphere is used to generate mood data.

Lookup follows grid spin/tilt. Raised composed atmosphere follows the sun and
Night, including terminator/backlighting; Plain and raw atmosphere remain
unlit. Alpha blending can tint light backgrounds; white-on-white stays subtle.

## Cache and resource constraints

Full engine renders invalidate terrain/color/shadow/mood data. Camera-only
draws and exports reuse maps. Planet spin reuses terrain/mood but refreshes
world-lit shadows. Atmosphere None skips both mood passes and refreshes when
reenabled. Background/Planet setting re-presentation must not advance texture
effects or unnecessarily invalidate terrain/shadows.

Allocate terrain/color/shadow resources only for the selected path; release
unused surface resources on form/surface changes. Rebuild bounded geometry
and resize maps when grid dimensions change. Presenters dispose their geometry,
materials, and owned targets; shadow passes must not dispose shared geometry.
Restore renderer target and clear state around auxiliary rendering.
