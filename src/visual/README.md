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
- `G+B` pack one tagged 16-bit lifecycle code. `0–32767` carry a 15-bit Age
  payload; `32768–65535` carry a 15-bit Trails payload. Code `32768` is a real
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
again without regeneration. Keyboard shortcuts `1–4` select Base, Age,
Age + Trails, and Trails while preserving Refractory; `5` toggles Refractory.

2D composes the display first, then optional Glow, then optional Persistence.
Glow samples only displayed living cells—Age when enabled, otherwise Alive
color—and never Refractory or Trails. Persistence accepts any composition and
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

### Landscape (2.5D)

The mode picker presents 2D, 2.5D, and 3D. Internally there are two simulation
families: `InstrumentMode` remains `2d | 3d`, while the visible
`InstrumentViewMode` is derived from that family and the current display.
Landscape selects 2.5D; returning to 2D selects Flat. Mode changes use
`setInstrumentViewMode`, and snapshots retain their existing 2D/3D types.
Restoring a 2D snapshot containing Landscape therefore also selects 2.5D in
the picker without a separate serialized UI-mode flag.

Landscape is a spatial presentation of the existing 2D instrument. It shares
the same live state texture, rules, grid, lifecycle
timing, seeds, colors, and transport. Switching Flat/Landscape does not recreate
the engine, resize the grid, or reseed it. Both views use the same grid-resolution
policy; explicit resolution changes and canvas resizes retain ordinary 2D behavior.

`LandscapePresenter` lazily creates one GPU-driven box instance per grid cell.
The existing display pass supplies composed colors (including lineage) and
footprint fill. Landscape uses square footprints, independently controlled by
Cell sizing. Living, Refractory, and Trails height profiles reuse the shared
Fixed/Grow/Shrink/Pulse curves and the same layer visibility, precedence, onset,
and regional state-count interpretation as Flat. Refractory excludes Pulse.
Heights are measured in cell widths, from zero to 32, and columns are anchored
to the ground. Zero-height cells are clipped. Terminal Trails with nonzero
minimum height remain visible until rebirth or clearing; height is not expiry.

Normal navigation provides rotation, zoom, pan, and reset with Perspective
(the default) or Orthographic projection. Fly shares the native 3D instrument's
pointer-lock controller and movement tuning, scaled to Landscape's grid span.
Fly uses Perspective and retains the chosen Normal projection for returning.
Mode handoffs clear residual motion and preserve the current view; rotation
can cover the full scene, including views below the ground plane.
Camera navigation advances once per animation frame, independently of simulation
speed and burst stepping, including while paused. Rendering and export do not advance it. Switching
projection preserves the orbit target, viewing direction, and vertical span at
the target. Camera projection is serialized as the additive top-level
`landscapeCameraProjection` setting; camera pose remains session-only. The additive
`cameraNavigation` snapshot field stores mode, speed, acceleration, and braking.
`LandscapeCameraController` owns framing, projection, and navigation separately
from `LandscapePresenter` drawing. Scene owns height controls, while Cell sizing
continues to own footprints. Brush,
selection, and Seed Designer overlays remain Flat-only; seeds can still be
explicitly applied in Landscape. Region visualization uses the shared analytic
layout and grid aspect on both columns and ground.

Scene appears in 2.5D and selects its presentation type, currently Landscape.
The separate Camera section and toolbar share Normal/Fly controls with Volume;
right-clicking the toolbar picker opens navigation, projection or Fly speed,
and Reset controls. Changing views remounts
only the toolbar, dismissing its old contexts without recreating the engine.
Brush settings, active tool, and selection bounds are retained for returning to
Flat; tool sections, catalogue brush/capture actions, shortcuts, and pointer
editing are unavailable in Landscape.

Planet integration into 2.5D is deferred. It remains on the existing console
and snapshot path with its existing grid-sizing behavior. A later integration
should make Planet consume the shared grid without implicitly resizing or
reseeding it, then expose it as another Scene type and remember the last spatial
type when leaving 2.5D. Do not add a third simulation store or snapshot family.

Glow and Persistence are paused in Landscape without changing their settings.
View image export includes the current geometry and camera, omits region
visualization, and does not advance simulation or camera damping. The console
state-texture override uses raw RGB with fixed one-cell heights and full
footprints, retaining the stored height settings for composed output.

Snapshots capture the complete additive top-level `landscape` configuration
and `displayMode: 'landscape'` within the current 2D schema. Omitted Landscape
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

Snapshots store reproducible instrument configuration—including layer flags,
onset, complete gradients, timing, Alive visibility, Cell sizing, 2D cell
shape, and 2D effects—but never live GPU cells or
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
