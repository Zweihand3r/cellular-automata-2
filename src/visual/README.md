# Visual architecture

The visual system is a composition of one base treatment and three independent
lifecycle layers. It is shared conceptually by 2D and Volume, while each
instrument keeps its own store, randomizer context, engine, and renderer.
There is no shading-mode or Volume-color-mode compatibility path.

## State and lifecycle

The GPU state texture is authoritative for both simulation and presentation:

- `R = 0` is empty, `R = 255` is alive, and `R = C - 2 ... 1` is the
  refractory countdown for a rule with `C` states. Only alive cells count as
  neighbours; only empty cells can be born.
- `G+B` pack one tagged 16-bit lifecycle code. `0â€“32767` carry a 15-bit Age
  payload; `32768â€“65535` carry a 15-bit Trails payload. Code `32768` is a real
  zero-phase Trail, so a waiting or wrapped Trail is never confused with an
  empty cell.
- `A` carries lineage data. The default shaders remain lineage-free; generated
  variants decode and inherit lineage only when the applied strategy needs it.

Age starts on birth and advances while a cell remains alive. Death replaces
the Age tag with a Trails tag and starts any refractory countdown. Trails then
follow the selected onset:

- `at-death` advances Trails on the death step and throughout the countdown.
  Refractory may hide the Trail, but does not pause it.
- `after-refractory` writes tagged phase zero at death, preserves it while
  `R > 0`, and advances for the first time on the `R = 1 -> R = 0` step.

Non-looping Age and Trails clamp at phase `1`. A terminal Trail remains tagged
and visible until rebirth; matching the Background color is not expiry.
Looping phases wrap. Layer visibility is presentation-only and must never gate
phase advancement, reset packed state, or reseed the grid. Seed, brush, preview,
and direct-mutation paths must use the same packing helpers; newly added live
cells start with one Age step and erased cells clear the phase.

## Presentation and composition

Presentation precedence is:

1. Background is the fallback.
2. Trails color rule-dead cells carrying the Trails tag.
3. Refractory replaces Trails while the countdown is positive.
4. Alive color (`monoColor`) colors living cells when it is visible.
5. Age replaces Alive color for living cells when Age is enabled.
6. Lineage treatment and instrument-specific output processing run afterward.

Alive-color visibility is independent of the Age/Refractory/Trails flags. Age
therefore remains visible when Alive color is off. With `C2`, Refractory may be
enabled in configuration but has no cells to display.

`visualLayers` stores three independent booleans. The eight entries in
`visualCompositions.ts` are convenience recipes for their combinations, not
exclusive render modes. Applying a recipe copies its flags and, where defined,
its recommended Trails onset; toggling a layer directly preserves the current
onset. Disabled layers retain their gradients and timing so they can be shown
again without regeneration. Keyboard shortcuts `1â€“4` select Base, Age,
Age + Trails, and Trails while preserving Refractory; `5` toggles Refractory.

2D composes the display first, then optional Glow, then optional Persistence.
Glow samples only displayed living cellsâ€”Age when enabled, otherwise Alive
colorâ€”and never Refractory or Trails. Persistence accepts any composition and
must use separate read/write targets. Planet projection consumes the composed
result. Volume has no Glow or Persistence. Volume seed preview intentionally
overrides normal visual composition and uses full-size cubes.

The 2D console-only `state-texture` output bypasses that composition and the
optional effects chain. It presents the simulation texture's RGB bytes, forces
opaque output so lineage data in `A` cannot become cell fill or canvas alpha,
and replaces only zero-RGB cells with the configured Background. Cell sizing,
cell shape, gradients, layer visibility, lineage color, Glow, and Persistence
remain stored but are presentation-inactive until composed output is restored.
Age and Trails timing continue to evolve normally, and the override is
session-only rather than snapshot state. Volume has no equivalent override.

Flat 2D cell shape is a global presentation choice independent of Cell sizing.
The viewport and preview masks apply Square, Diamond, Circle, or Cross to the
composed output; Square at full fill keeps the unmasked fast path. Because the
mask runs after the optional effects chain, a non-square shape also shapes Glow
and Persistence output. Planet output does not currently apply cell shape.

Flat 2D cell sizing is an optional presentation layer with independent Living,
Refractory, and Trails profiles. Living sizing follows the Age phase even when
the Alive color is shown instead of Age. Fixed, grow, and shrink are available
for every profile; Living and Trails also support pulse. The display pass stores
the resolved fill in its output alpha channel, and the same flat viewport and
preview masks use it to scale the selected global shape against the configured
Background. Glow and Persistence are paused without changing their stored
settings while sizing is enabled in Flat display. Planet output does not
currently apply cell sizing.

### Spatial surfaces (2.5D)

The mode picker presents 2D, 2.5D, and 3D. Internally there are two simulation
families: `InstrumentMode` remains `2d | 3d`, while the visible
`InstrumentViewMode` is derived from that family and the current display.
`displayMode: 'flat' | 'spatial'` selects 2D/2.5D, and
`sceneForm: 'plane' | 'planet'` retains the 2.5D form while viewing Flat. Mode changes use
`setInstrumentViewMode`, and snapshots retain their existing 2D/3D types.
Restoring a 2D snapshot containing spatial display therefore also selects 2.5D in
the picker without a separate serialized UI-mode flag.

Spatial display presents the existing 2D instrument in 2.5D. It shares
the same live state texture, rules, grid, lifecycle
timing, seeds, colors, and transport. Switching Flat/spatial display does not recreate
the engine, resize the grid, or reseed it. Both views use the same grid-resolution
policy; explicit resolution changes and canvas resizes retain ordinary 2D behavior.

Scene's Form selector offers Plane and Planet. Both use one shared Surface
selection: Cityscape (independent columns, the default) or Landscape (a connected
height surface). `surfaceType: 'columns' | 'smooth'` selects geometry for either
form. Planet's separate `planetPlain` flag defaults to false. The Surface icon
segments present Plain as a third, Planet-only choice, retaining the remembered
Cityscape/Landscape value. Choosing a raised segment on Planet clears Plain.
Plain hides height, color and shadow controls without changing their settings;
its flag is ignored on Plane and remembered when returning to Planet.
Both forms retain `displayMode: 'spatial'` internally and preserve the same live
simulation when switching. Raised surfaces share height, color and shadow
settings across both forms; smoothing applies only to Landscape.
`surfaceSmoothness` stores Gaussian smoothing in cell widths, from zero to
four, defaulting to 1.5. Omitted values in
current-version imports restore Cityscape and the default smoothing amount.

Naming follows responsibility: `surface*` covers surface selection, lifecycle
heights and color blending, while `scene*` covers ground, shadows, Clay and camera
settings shared by both surfaces. Defaults, types and options live in
`constants/surface.ts` and `constants/scene.ts`. Landscape names only the smooth
surface in the UI; it is not an internal name for all spatial presentation.
`SurfacePresenter`, `SurfaceMapPass`, `SceneShadowPass` and `SceneCameraController`
use the same distinction, as do their shader functions and uniforms.

Snapshot version 17 stores `sceneForm`, `planetPlain`, `sceneBlackBackground`,
the shared resolved grid, and the `surfaceHeights`, `surfaceType`,
`surfaceSmoothness`, `surfaceColorMode`, `surfaceColorSmoothness` and `scene*`
fields, and the `flat | spatial` display value. The separate Planet resolution and
Map projection fields no longer exist. Older snapshot versions and former keys
are rejected without migrations or aliases. Current-version partial imports
still merge omitted top-level fields from defaults; supplied height profiles
must be complete. Console `view.mode spatial` selects the existing 2.5D display.

For Cityscape, `SurfacePresenter` creates one GPU-driven box instance per cell.
The existing display pass supplies composed colors (including lineage).
Cityscape uses fixed full-cell square footprints; Cell sizing is inactive
throughout 2.5D, with its configuration preserved for Flat. Living, Refractory,
and Trails height profiles reuse the shared
Fixed/Grow/Shrink/Pulse curves and the same layer visibility, precedence, onset,
and regional state-count interpretation as Flat. Refractory excludes Pulse.
Heights are measured in cell widths, from zero to 32, and columns are anchored
to the ground. Zero-height cells are clipped. Terminal Trails with nonzero
minimum height remain visible until rebirth or clearing; height is not expiry.

Landscape reuses the same decoded lifecycle height function through
`SurfaceMapPass`. It resolves heights into a presentation-only RGBA8
target, with a 16-bit height in RG over the zero-to-32-cell range. A separable
Gaussian filter smooths these decoded heights through two alternating targets;
packed simulation bytes are never filtered or modified. Zero height smoothing
retains a connected surface; the blur passes are skipped when both active
smoothing amounts are zero. Border samples clamp to the finite grid,
independently of the simulation's Wrap setting.

The indexed surface mesh samples the height map after decoding its bytes, with
up to two segments per cell and a maximum of 512 segments on the longer edge.
Mesh density does not increase with Smoothness. Normal vectors come from height
differences in world cell units. Perimeter skirts close the surface down to
y = 0, including with zero platform padding. Zero-height fragments are omitted
after evaluating shadow and outline derivatives. Cell sizing is inactive
throughout 2.5D, with its settings retained for Flat. Raw output
retains the selected surface and smoothing, using the existing one-cell decoded
heights and raw RGB colors while bypassing lighting, Clay, shadows and fog.

Scene's Color row pairs palette colors with a Clay toggle. On Landscape the
palette side is the Unblended / Auto blend / Custom blend select, which stays
usable but muted while Clay is on. Cityscape shows a Palette | Clay segment,
preserving Landscape's remembered blend choice when switching surfaces. The
collapsed Scene header repeats the Clay toggle. Unblended samples the original composed
color texture at cell boundaries. Auto blend (Landscape's default) follows the
height Smoothness control, which defaults to 1.5 cell widths. Custom blend exposes
the independent Blend slider in cell widths (zero to four, default 0.5). Its amount is retained
while Auto blend, Unblended, or Clay is selected. Both blend options weight each
cell's linear-RGB color by its decoded height.
Zero-height cells contribute no color. The surface pass writes height and
normalized color to separate RGBA8 attachments in the
same resolve and horizontal/vertical filter draws. Normalized colors are stored
as display RGB between passes and decoded to linear RGB for each blend, retaining
byte precision around sparse features without requiring float render targets.
The height attachment's spare BA channels carry a separate 16-bit contribution
height for color, so its normalization stays independent of geometry smoothing
through both filters and final interpolation. Both filters share height-texture
reads and restrict color reads and decoding to the color neighborhood. Separate
radii add no targets or draws. Final surface sampling interpolates colors in
linear RGB with their own contribution weights, falling back to Background where
the color neighborhood contains no contributing cells. Near ground level it
mixes toward Background over the first half cell of height.
It then returns to display RGB for the existing lighting, shadows and fog, whose
strengths and color-space behavior remain unchanged. Clay and raw output bypass
color blending. Unblended, Clay and raw output use height-only targets; color
attachments exist only while a blend option is active. Camera-only draws and
exports reuse the cached color map. `surfaceColorMode` stores `cells` for
Unblended, `auto-blend` for Auto blend, and `blended` for Custom blend; the
existing `blended` value retains its independent smoothing behavior. Omitted
current-version fields default to Auto blend.
`surfaceColorSmoothness` stores the independent color amount as an additive
snapshot field, defaulting to 0.5 when omitted. The slider appears only for Custom
blend. Clay remains an override through `sceneClayEnabled`, preserving the
remembered palette mode. `setSceneClayEnabled` toggles the override alone.
`setSceneColorMode` picks a palette blend and clears Clay atomically, so
choosing a blend while Clay is on returns to palette colors; Cityscape's Palette
clears Clay without replacing Landscape's remembered blend choice.

Height maps and shadows refresh on full engine renders and reuse their cached
results during camera-only presentation and export. Changing surface geometry
recreates its shadow pass; returning to Plane Cityscape releases height-map targets.
Grid changes rebuild Plane's bounded surface mesh and resize its targets. All
surface geometry and height-pass resources are disposed with the presenter.

Column, terrain and ground shader variants omit shadow transforms, coordinates, depth
comparisons and derivatives when Shadows is Off. Fog code and view-depth
varyings are generated only for composed Endless output. Raw state-texture
output omits both features. Shadow quality changes between Low, Medium and
High resize the map without changing the shader variant.

Scene's Ground setting offers Off, Platform (the default), and Endless. Platform
has Thickness (0.25â€“32 cells, default 6) and Padding (0â€“32 cells, default 0) sliders
beneath Ground. Both use the same cell-width units as column heights: one cell
width is one scene unit, independent of grid dimensions, viewport pixels and
animated column footprints. Padding extends beyond each grid edge. Fractional
cell widths are supported, and zero padding gives a flush edge. Platform is a
closed box slab whose top meets cell bases at y = 0, and its thickness extends
downward. All six faces
share the ground's color and directional lighting; region outlines apply only
to the top. Endless follows the camera horizontally and covers the frustum's
horizontal bounds using the same two-triangle mesh at y = 0. A small polygon
depth offset keeps ground surfaces behind coincident cells without introducing
a geometric gap. Endless retains the existing camera clipping range and always
fades ground, columns, and region visualization into Background using smooth depth
fog, starting halfway through
the clipping range and reaching full opacity at 90%, before the far cutoff.
Fog uses view depth for both camera projections, is disabled for Off and Platform,
and is bypassed alongside lighting in raw state-texture output. The simulation
grid remains finite, and region visualization stays aligned to that grid in
either mode. Ground uses Background as its base color and shares the columns'
ambient and directional face shading. Lighting is bypassed in raw state-texture
output. Ground remains one mesh and draw, reusing its plane or box geometry when
switching modes; both geometries are disposed with the presenter.

Ground mode is serialized in the top-level `sceneGroundMode` field.
Omitted values in partial current-version snapshots default to Platform. Ground
extent and position are derived from the grid and camera rather than serialized.
The `scenePlatformThickness` and `scenePlatformPadding` snapshot fields
store cell-width multipliers (6 and 0 by default). The settings are retained while
Ground is Off or Endless. Omitted dimensions
in partial current-version snapshots use the defaults; supplied values must be
finite and within range.
Camera Reset and initial framing include the platform's padding and thickness.
Changing the sliders preserves the current view and updates clipping bounds;
Fly movement speed continues to use the simulation grid dimensions.

Scene's Shadows selector offers Off, Low (1024), Medium (2048, the default),
and High (4096). One fixed-direction square depth map is resized for the chosen
quality, capped by the device's maximum texture size. Columns cast onto ground
and other columns; shadowing reduces directional illumination while preserving
ambient light. Four depth comparisons filter the edges. Each tap uses the receiver
plane's depth at its texel center to avoid self-shadow stripes and checkerboard
patterns on roofs and walls. Screen derivatives are evaluated before per-fragment
bounds and lighting branches; degenerate receiver planes use a finite fallback.
Depth and normal offsets scale with world units per shadow texel and are capped
to limit detached shadows. The shadow camera fits tightly to the finite grid
and configured height range, with padding for filtering and normal offsets.
Ground shadow projections extend its depth range without expanding its XY
coverage: points along the same light ray share a map position. This preserves
detail while covering surrounding shadow reach even with Endless ground. The
map does not follow the view camera or cover the entire floor.
`SceneShadowPass` shares the active surface geometry, uniforms, and generated
vertex shader with the display pass, keeping heights, footprints and regional
rules aligned without CPU cell readback. Terrain uses the same zero-height
discard in its depth pass. Ordinary engine renders invalidate the map;
camera-only redraws and exports reuse it. Quality changes resize the target,
refit its padding and update texel-dependent filtering and bias before redrawing.
Off releases the map; raw state-texture output skips the depth pass without
changing the selected quality. Render-target state is restored after shadow
drawing, and the pass owns disposal of its material and target, not shared geometry.
The `sceneShadowQuality` snapshot field stores the selection.
Omitted quality in partial current-version snapshots defaults
to Medium. The depth map, light camera and cache remain transient. FPS must be
evaluated in the running app for the intended grid size and device.

Raised-surface lighting is one fixed sun in display (sRGB) color:
`color × (48% + 52% × sun × shadow)`, shared by `createSceneLightingShader` in
`sceneLighting.ts`. Scene's Night slider (below Shadows, hidden for Plain) only
changes the 48% ambient term on surfaces turned away from the sun: it lowers the
floor toward 10%, desaturates toward luminance and adds a cool moonlight tint,
blending in across the terminator. Lit faces and their cast shadows keep the day
look. It applies to every palette color mode and Clay on both forms; on Plane, with
its high fixed sun, it mainly darkens walls facing away.

Planet surfaces judge night by where a point sits rather than which way its face
points: each vertex passes the sun's height above its local horizon (`vSunHeight`),
taken from the cell center for Cityscape, so a building's walls share its roof's
day or night, and from the sphere direction for Landscape. Judging by face normal
left Cityscape walls that face the sun from the night side at the day floor. The
same height cuts direct sunlight as the sun sets below the local horizon, the
planet's own shadow, so those walls stay unlit even with Shadows Off. Off (0)
matches the original lighting apart from that correction. The `sceneNightAmount`
snapshot field stores 0–1; omitted values in partial current-version snapshots
default to Off.

Scene's Clay toggle replaces rendered cell colors, ground, Background and
Endless fog with one warm off-white base color while keeping lighting and cast
shadows. It defaults off. The override is applied in spatial presentation;
the composed color texture and its footprint alpha, palette settings, layer
visibility, height profiles, and lifecycle timing are unchanged. Palette edits
made while Clay view is active appear when it is disabled. While Clay applies
(2.5D, not a Plain planet), the Visual section and Visual editor show
`SceneClayNote` with an inline Turn off action. Region visualization
remains available as a diagnostic overlay. Raw state-texture output bypasses Clay
view. View exports capture the active appearance, and the top-level
`sceneClayEnabled` snapshot field stores the override alongside the original
palette. Omitted values in partial current-version snapshots default to off.
No additional render pass is used.

Normal navigation provides rotation, zoom, pan, and reset with Perspective
(the default) or Orthographic projection. Fly shares the native 3D instrument's
pointer-lock controller and movement tuning, scaled to the scene's grid span.
Fly uses Perspective and retains the chosen Normal projection for returning.
Mode handoffs clear residual motion and preserve the current view; rotation
can cover the full scene, including views below the ground plane.
Camera navigation advances once per animation frame, independently of simulation
speed and burst stepping, including while paused. Spatial playback and bursts
use `stepForAnimationFrame` to advance every simulation step while deferring
display composition, shadow-map refresh and scene presentation until after the
camera update. Multiple steps and camera movement therefore share one final
presentation per playback frame. Camera-only frames reuse composed colors and
the shadow map. Manual single steps still render immediately, and exports flush
any pending spatial state before capture. Flat retains per-step rendering so
Persistence continues to advance at its existing cadence. Rendering and export
do not advance the camera. Switching
projection preserves the orbit target, viewing direction, and vertical span at
the target. Camera projection is serialized as the top-level
`sceneCameraProjection` setting; camera pose remains session-only. The additive
`cameraNavigation` snapshot field stores mode, speed, acceleration, and braking.
`SceneCameraController` owns framing, projection, and navigation separately
from presentation. Scene owns height controls. Brush and selection editing
remain Flat-only. Seed Designer presents the shared grid as an independent flat
inspection overlay over any selected form; seeds apply to the same simulation. Region visualization uses the shared analytic
layout and grid aspect on both columns and ground.

Scene appears in 2.5D. Form selects Plane or Planet; Surface icon segments select
Cityscape or Landscape, with Plain as an additional choice on Planet.
The separate Camera section shares Normal/Fly controls with Volume. The 2.5D
toolbar's Scene slot picks the form on left click; right click opens Form,
Surface, Clay, Ground or Atmosphere, and a camera action (Plane view presets or
Planet reset). See `src/controls/README.md`. Changing views remounts
only the toolbar, dismissing its old contexts without recreating the engine.
Brush settings, active tool, and selection bounds are retained for returning to
Flat; tool sections, catalogue brush/capture actions, shortcuts, and pointer
editing are unavailable in spatial display.

### Shared grid and Planet surfaces

Grid sizing is independent of Form. All presentations use the same integer
dimensions and state texture; switching display or form never resizes or reseeds.
Automatic Odd/Even sizing retains its viewport/pixel-cell-size policy. Manual
dimensions are independent of the viewport and capped by the smaller of the
device texture limit and `MAX_GRID_DIMENSION` (4096). The Grid section offers
viewport-derived presets on Flat, square presets on Plane and 2:1 presets on
Planet through one atomic `setGridDimensions` action. Flat suggestions target
1/2/3/4/5/6/8/10/12/16/24px cells using the canvas dimensions in CSS pixels.
Quick size opens from the Scaling icon beside the dimensions; its labels show
only the resulting resolution after grid limits. Selecting a preset fixes the Manual
dimensions; window resizing refreshes suggestions without changing that grid.
Explicit resolution changes retain ordinary reseeding behavior. Metadata-only
grid updates do not reapply seeds or reconcile grid-local configuration.

Flat fits manual grids at their original aspect, including when cells occupy
less than one screen pixel. Zoom enlarges the entire grid across the window;
clipping follows the transformed grid bounds rather than its original fitted
rectangle. Uncovered space uses the visual Background color. Pan limits keep
each axis centered until it fills the window, then allow navigation to its grid
edges. Fit/zoom changes sampling, never simulation resolution. Pixel Cell size
is shown only for automatic sizing. Snapshots restore
their resolved integer dimensions without adapting them to the receiving window.
Restoring a grid establishes those dimensions before seed configuration is
reconciled, preserving partial seed regions from larger snapshots. Cell size
metadata uses the same integer 1–32px range as the automatic sizing control.
Recreating the engine for a grid change retains the stored 2D zoom.

Visual Cell sizing recommends 16px cells for Auto or a viewport-derived Manual
resolution targeting the same size at Fit. The Manual recommendation follows
the viewport aspect, independently of the current grid aspect or zoom. Minimum
grid dimensions can prevent 16px cells on small viewports; suggestions show the
achievable size, and zoom remains an alternative. The Cell size slider remains
in Grid for automatic resolution. Image Seed Designer uses a Resolution select
with the shared Grid presets and an Image size option; choosing one sets a
fixed Manual grid.

Planet's Plain surface is a separate fast path retaining its 96 × 48 sphere and
unlit composed texture. It allocates no terrain maps or shadow targets.
Switching from Plane releases its terrain maps, dense mesh and shadow target
while preserving its camera pose and surface configuration. Atmosphere None
skips the mood-map passes. Planet maps the whole grid over
longitude/latitude regardless of aspect; 2:1 is a suggestion, and poles retain
ordinary rectangular-map distortion. Simulation topology and Wrap are unchanged.
The former Planet Map projection and map-width setting have been removed:
2D is the flat counterpart of either form.

Both spatial forms use the visual Background color, with Clay's background
override on raised surfaces. The Scene editor's Black background switch appears
below Shadows and overrides either backdrop with the original dark space color
(`#06070a`), independently of form, surface and atmosphere. It defaults off,
preserves profile/Clay ground and cell colors, and has no effect on 2D or Seed
Designer. Endless-ground fog uses the overridden backdrop while ground and
Landscape base blending retain the profile/Clay color. Snapshots capture the
shared `sceneBlackBackground` field; omitted current-version fields default to
false. This replaces the former Planet-only key in version 17. Background and
Planet setting edits re-present the current output without advancing
Glow/Persistence history or invalidating cached terrain and shadows.
Their shared atmosphere is a shell traced per pixel around the planet center,
so its outline and thickness stay correct at any camera distance, in either
projection, and from inside the shell in Fly. It draws the shell sphere's back
faces after the planet, without depth testing, using ordinary alpha blending so
its color can tint light backgrounds as well as appear against dark ones. Each
view ray is intersected with the shell and the ground; optical depth through an
exponentially thinning density sets opacity, and squaring the resulting haze
keeps the glow concentrated near the planet like the original halo. Haze over the
planet's face therefore thickens toward its edge. Rim, Haze and Bulb are shell
presets (scale height and density, in base-sphere radii) in
`PLANET_ATMOSPHERE_SHAPES`; the shell ends four scale heights above the tallest
possible terrain.

The air rests on the local average terrain height rather than the base sphere or
the tallest possible terrain. Resting on the tallest terrain left a visible gap
above lower Cityscape columns; resting on the base sphere painted dense low air
over column tops. Each ray first finds the grid beneath it on the base sphere,
then reads that region's average height. Raised terrain has gaps, so rays grazing
that ground still collect the air beyond it, from where they leave the ground to the
shell. That far-side air blends in by closest distance across the terrain band, from
the solid base sphere to the average terrain; a hard switch drew a ring at the ground
outline. Plain has no band, so the step lands on the planet's own edge. The ground's
interior never counts: measuring the far side from where rays enter the ground ran
through the solid planet at full density and drew a bright ring inside the edge on
pale palettes. Near-side air takes 12 midpoint samples of its own, and the far side
takes 8 more only inside the blend band. Spreading one sample set over the longer
ray instead shifted the near-side estimate the moment blending began, which drew
a faint ring inside the edge. Plain rests on the unit sphere.

Atmosphere color comes from a grid-space mood map rather than a camera capture,
built in two full-screen passes. First, one quad reduces the grid into a 192 × 96
mood source: each texel area-averages every grid cell it covers, with fractional
weights where the grid is not a multiple of the source, so fine cellular patterns
cannot alias whatever the grid size. RGB is average linear color; alpha is the
average decoded terrain height as a share of the tallest possible terrain (zero on
Plain). Heights are decoded from the packed RG bytes before averaging, never
filtered packed. Cell colors match each surface kind: Plain's composed texture,
Cityscape's colors with Background on zero-height caps, Landscape's colors, or
blended Landscape's color faded into Background over low ground, with Clay
overriding raised kinds. The earlier per-texel nearest samples could turn a
50/50 stripe pattern entirely red or entirely blue as it shifted by two cells.
The source has mipmaps. Second, a 24 × 12 longitude/latitude map averages a
footprint two tiles across around each tile, so neighbours overlap into a smooth
map that wraps in longitude. Rows narrow toward the poles, so longitude footprints
widen to cover at least a similar arc of the sphere, following each row's
pole-side edge: both polar rows average their whole cap and meet in one color.
Without this the air pinched into streaks at the poles, which the former
screen-space capture never had. Each tile takes 8 × 4 samples from mip levels as
wide as their spacing, so every source texel in the footprint contributes however
wide polar spans grow; a fixed lattice of single cells let banded terrain read as
full height or none. Both targets are 8-bit linear color, like the former mood map.
Each pixel reads the color beneath its ray's closest approach to the planet,
through the planet's spin and tilt, so the air keeps the colors of the grid below
it. The map changes only with grid colors: full engine renders and Plain's
per-step output invalidate it, while camera moves and spin reuse it. Atmosphere
None skips both mood passes and refreshes the map when the atmosphere returns. On raised surfaces with composed output, the air
follows the sun and Night: it keeps the surfaces' 48% floor on the side turned
away, stays lit slightly past the terminator, and brightens when backlit by the
sun. Plain and raw state-texture output keep it unlit. White atmospheres remain
subtle on white backgrounds. Presentation restores the renderer's clear color and alpha.

Both forms use shared Normal/Fly controls and Perspective/Orthographic projection.
Planet has its own unit-sphere framing and session camera pose. Spin remains
object rotation, separate from camera movement. Camera damping and spin advance
once per animation frame even when simulation is paused. Plain Planet preserves its
per-simulation-step Glow/Persistence chain while deferring sphere presentation
until after the frame's camera update. Exports flush pending presentation without
advancing effects, camera or spin. Plain uses no raised-surface shader branches.

Seed Designer uses the existing seed texture and grid-space preview pass for
both forms. It does not change `displayMode` or `sceneForm`. Its flat inspector
has a separate transient viewport, aspect-preserving fit and wheel/drag
navigation using the same full-window projection. Scene controls release input
and pointer lock while it is visible;
the opaque inspector replaces scene drawing rather than rendering a hidden
sphere/terrain behind it. Preview edits remain separate from applied state.
The existing pause-on-entry/restore-on-exit behavior is retained. View exports
omit the inspector and preserve the selected form and normal view.

`PlanetSurface` owns Cityscape and Landscape resources; Plain remains separate.
Planet Cityscape uses one instanced, radially extruded tile per grid cell. Its
corners follow latitude/longitude boundaries, narrowing toward the poles without
overlapping neighboring footprints. Each tile has a flat cap and sides, with
zero-height caps retaining the base globe. Polar rows retain their full heights;
there is no cell aggregation or mesh-resolution cap. Large grids therefore cost
considerably more geometry than Landscape. A single cached height-resolve pass
reuses the shared lifecycle and regional interpretation without smoothing or
color-map attachments. Cityscape offers Palette and Clay. Its atmosphere mood
uses the coarse displaced sphere rather than drawing all column instances again,
sampling Background for zero-height cells to match the visible ground caps.

Planet Landscape displaces a bounded sphere with the shared `SurfaceMapPass`.
Height is radial, using one latitude cell's angular width (`PI / rows`) as the
world-space height unit on a unit sphere. Height/color interpolation and Gaussian
filtering wrap longitude and clamp latitude, independently of simulation Wrap.
Displacement fades to the base radius across the first/last latitude cell so all
pole vertices meet. Normals follow finite differences of displaced sphere positions.
The mesh uses up to two segments per grid cell, capped at 512 on either axis;
atmosphere color sampling keeps its inexpensive 96 × 48 sphere.

Landscape supports Unblended/Auto blend/Custom blend, or Clay. Both raised surfaces
use lighting, shared lifecycle height profiles, regional interpretation and
optional cast shadows.
Clay bypasses cell-color sampling; raw state output bypasses lighting. The
atmosphere's sampling material changes only when its color-blending variant does,
and drawing does not reapply unchanged camera bounds or projection.
Ground/platform/fog controls remain Plane-only. Terrain maps and shadow targets
are allocated lazily and disposed when returning to Plain or selecting Plane.
Camera-only draws and exports reuse the height/color maps and stationary shadow
map. Spin rotates the globe in world lighting, so it refreshes shadows each
frame while retaining height/color maps. Shadows Off omits its shader path and
allocates no shadow target. Plain retains its original sphere geometry, surface
shaders and pass counts and never allocates terrain resources. Omitted
`surfaceType` and `planetPlain` in current-version imports default to Cityscape
and false. The former separate Planet surface field is not accepted.

View/History controls remain deferred; history will have its own recording and
layout controls. No additional
simulation store, snapshot family, or state-texture channel is introduced.

Glow and Persistence are paused on raised surfaces without changing their
settings; Plain Planet retains its existing texture effects.
Both Plane and raised Planet surfaces compose and present the final simulation state
once per animation frame after the shared camera update.
View image export includes the current geometry and camera, omits region
visualization, and does not advance simulation or camera damping. The console
state-texture override uses raw RGB with fixed one-cell heights and full
footprints, retaining the stored height settings for composed output.

Snapshots capture the complete top-level `surfaceHeights` configuration
and `displayMode: 'spatial'` within the current 2D schema. Omitted surface
configuration in partial current-version imports comes from defaults; supplied
profiles must be complete. No history slices or additional simulation channels
are stored.

Volume presentation keeps one indexed cube instance per coordinate, clips
hidden instances in the vertex shader, uses an opaque discard-free fragment
path, and traverses from the camera-facing corner. Its Cell sizing profiles
match 2D: Living, Refractory, and Trails resolve their own fill. All three
support fixed, grow, and shrink; Living and Trails also support pulse. When Cell
sizing is off, the presenter selects a dedicated full-cube vertex-shader
variant with no sizing uniforms, mode branches, or fill interpolation. Preserve
those constraints when extending Volume visuals; see
`src/simulation/volume/README.md` for the full rendering contract.

## Profiles, presets, and randomization

Two preset roles are intentionally separate:

- `startupVisualProfiles.ts` contains internal appearance plus family-strategy
  profiles. One profile is selected per application session and supplies the
  initial colors, gradients, timing, and generation context to both
  instruments. Instrument defaults still own composition and Trails onset.
- `visualFamilyPresets.ts` contains the user-facing presets. Each supplies a
  family strategy, Background and Alive colors, complete data for all three
  layers (including disabled ones), a composition, and an onset. Applying one
  also replaces that instrument's visual generation context. Alive visibility
  and 2D effects remain independent.

Family generation always creates a coherent Background/Alive/Age/Refractory/
Trails appearance. The family-only action preserves composition, onset, and
Background while replacing family appearance and unlocked timing. Global and
Visual-section randomizers may also choose composition and onset; their
weights live in `randomizerConfig.ts`, and `C2` filtering removes recipes that
require Refractory. The Composition lock preserves all three flags and onset;
the Onset lock can preserve onset while allowing composition to change.

Each instrument owns a session-only `VisualGenerationContext`: the last family
strategy plus reusable colors for Age, Refractory, and Trails. This is
generation input, not instrument state. It is not serialized in snapshots or
persisted randomizer preferences. Dedicated layer randomizers:

- change only their target gradient and applicable unlocked timing, never the
  Alive color or layer activation;
- can generate independent colors or reuse that layer's remembered family
  colors;
- use `Active visual style` to regenerate the target from the remembered
  family strategy; and
- force Echo-style Trails to loop unless the Trails-loop lock preserves the
  current value.

The standard Refractory archetypes are Flow, Fade, and Stain. The 2D indexed
lineage tonal generator is an intentional override of ordinary family
generation; Volume has no tonal override. Composition, onset, Background, Age
timing, Trails timing, and the whole Visual section retain their existing
randomizer lock boundaries. Exact per-layer appearance locks are not part of
the current contract.

## Snapshots and ownership boundaries

Snapshots store reproducible instrument configurationâ€”including layer flags,
onset, complete gradients, timing, Alive visibility, Cell sizing, 2D cell
shape, and 2D effectsâ€”but never live GPU cells or
`VisualGenerationContext`. Only the current schema is accepted. Partial
current-version imports merge omitted top-level state from that instrument's
default snapshot, not the current state; supplied nested objects must be
complete and arrays replace defaults.

Applying a snapshot preserves the instrument's remembered family strategy and
rebases all remembered layer colors from the restored gradients and
Background. The other instrument's context is untouched. Captured and saved
snapshots remain complete.

## Extension map

- Configuration: `src/constants/visualLayers.ts`, `visualCompositions.ts`,
  `visualFamilyTypes.ts`, `startupVisualProfiles.ts`, and
  `visualFamilyPresets.ts`.
- Lifecycle packing and evolution: `src/simulation/cellPhase.ts`,
  `shaders/rules/ruleStepCore.ts`, and
  `volume/shaders/volumeSimulationFragment.ts`.
- Presentation: `src/simulation/shaders/displayFragment.ts` and the Volume
  voxel vertex/fragment shaders. The 2D console-only raw presentation is in
  `src/simulation/shaders/stateTextureDisplayFragment.ts`.
- Generation: this directory, with orchestration under
  `src/state/randomizer/` and `src/state/volumeRandomizer/`.
- Store and snapshot wiring: `src/state/instrument/visualSlice.ts`,
  `useVolumeInstrumentStore.ts`, and `src/state/snapshots/`.

When adding a visual feature, extend these paths rather than introducing a
parallel mode. Preserve packed-phase continuity, Refractory-over-Trails
priority, complete disabled-layer data, separate per-instrument generation
contexts, current-schema-only snapshots, and the 2D/Volume renderer boundaries.
