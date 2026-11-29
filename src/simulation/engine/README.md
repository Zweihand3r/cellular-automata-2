# 2D engine and presentation

[AutomataEngine.ts](AutomataEngine.ts) owns 2D simulation, mutations, composed
output, Flat/Plane/Planet presentation, and capture. [AutomataCanvas.tsx](../../app/AutomataCanvas.tsx)
adapts instrument state; [react/useAutomataEngine.ts](react/useAutomataEngine.ts)
owns engine lifetime, input, playback, command synchronization, and provider
registration. Native [Volume](../volume/README.md) has its own engine.

## Simulation and presentation lifetime

Flat and spatial display share one live grid, rule, seed, lifecycle, and
transport. Switching display or Plane/Planet form does not resize, reseed, or
recreate the engine. Grid configuration changes currently recreate it; the hook
retains scene camera checkpoints across recreations and restores stored Flat
zoom. Canvas unmount disposes the engine and all lifecycle-bound listeners,
animation frames, export/capture providers, and owned GPU resources.

`step()` evolves once and renders immediately. Playback and exact bursts use
`stepForAnimationFrame()`, which never draws: `renderViewAnimationFrame()`
presents once per animation frame, after the camera update in spatial views.
Steps compose immediately only while Persistence accumulates or a selection
recording keeps every step; otherwise the frame composes its last step once,
so bursts and catch-up frames do not redraw per step. Manual steps still
render immediately. Camera damping and Planet spin advance
once per animation frame, including while paused; draw and export never advance
either. See [camera navigation](../camera/README.md).

Distinguish `render()`, which recomposes and invalidates surface caches, from
re-presentation of cached output. Viewport navigation and editing overlays
reuse composition without advancing Persistence. Export flushes pending spatial
presentation before capture.

## Composition and effects

[Shared lifecycle precedence](../README.md) is implemented by
[displayFragment.ts](../shaders/displayFragment.ts), with generated lineage and
regional variants. The normal chain is composed display -> optional Glow ->
optional Persistence -> viewport or spatial presentation.

| View | Cell shape/sizing | Glow and Persistence |
| --- | --- | --- |
| Flat | Global shape; optional independent Living/Refractory/Trails sizing | Available with sizing off |
| Plane Cityscape/Landscape | Full footprints or connected terrain; lifecycle heights | Paused, settings retained |
| Plain Planet | Composed texture on an unlit sphere | Available |
| Raised Planet | Radial columns or terrain; lifecycle heights | Paused, settings retained |

Glow sources only displayed living cells: Age when enabled, otherwise visible
Alive color. It never sources Refractory or Trails. While Glow runs (sizing is
then off), composed alpha marks exactly alive cells instead of fill, so each
glow sample is one fetch; its loops cover only the radius's disc. Persistence accepts every
layer composition and uses separate history read/write targets. Resuming it
after an inactive path clears its history before accumulating.

Flat Square/Diamond/Circle/Cross masking runs after effects; full-fill Square
has an unmasked fast path. Sizing writes resolved fill into composed alpha,
then viewport/preview masks scale the global shape against Background.
Profile modes follow the [shared lifecycle contract](../README.md#lifecycle-and-presentation).
Planet applies neither Flat shape nor sizing.

The console-only `state-texture` output uses
[stateTextureDisplayFragment.ts](../shaders/stateTextureDisplayFragment.ts):
simulation RGB, opaque alpha, Background only for zero RGB. It bypasses
composition, lineage coloring, shape/sizing, and effects while retaining their
settings and normal lifecycle advancement. Spatial raw output retains geometry
with fixed one-cell heights and bypasses lighting, Clay, shadows, and fog.
The override is session-only and unavailable in Volume.

## Grid and viewport

[ViewportController.ts](core/ViewportController.ts) and
[viewportTransform.ts](../shaders/viewportTransform.ts) share full-window
coordinates across drawing, picking, brush/selection previews, and outlines.
Manual grids fit at their original aspect, including subpixel cells. Zoom
enlarges the whole grid; clipping follows transformed bounds. Pan keeps an axis
centered until it fills the window, then permits navigation to its edges.
Uncovered space uses Background. Fit/zoom never changes simulation resolution.

Automatic Odd/Even sizing derives integer dimensions from viewport and pixel
cell size. Manual dimensions are viewport-independent and capped by the device
texture limit and [MAX_GRID_DIMENSION](../../constants/grid.ts).
All forms share this policy. Grid shortcuts in
[gridResolutionPresets.ts](../../controls/components/domain/grid/gridResolutionPresets.ts)
suggest viewport-derived, square, or 2:1 dimensions; choosing a form never
applies a suggestion. Window resizing refreshes suggestions without resizing
a Manual grid.

Actual dimension changes reconcile seed regions, parameters, and fixed
placement against the resolved grid, then reapply the seed unless Seed Designer
is previewing. Metadata-only updates neither reapply seeds nor reconcile
grid-local configuration. Snapshot restoration resolves the target grid before
clamping dependent configuration; recorded dimensions apply only when grid
restoration is enabled.

## Passes and interactions

- [core/README.md](core/README.md) owns spatial geometry, height/color maps,
  lighting, shadows, atmosphere, and cache/resource constraints.
- [Seeding](../seeding/README.md) owns sources; `SeedPass` writes live targets
  while `SeedPreviewPass` uses separate preview data. Designer's independent
  flat inspector replaces spatial drawing and suspends scene input.
- [Brush](../brush/README.md) and [selection](../selection/README.md) are
  Flat-only. Spatial views retain settings/bounds but guard all editing paths.
  `PreviewPass` owns reusable final overlays; keep them outside effects.
- [Image export and recording](../export/README.md) reuse presentation and omit
  overlays; View recording keeps them hidden until it stops. Selection GIF
  capture hooks `render()`, tagging step versus edit frames, and ends itself on
  leaving Flat view, grid resize or disposal. Raw regional readback is a
  separate selection service.
- `EngineTargets`, `EngineMaterials`, and `EngineResources` own targets,
  generated materials, and renderer/presentation resources respectively.
  Follow [shared texture rules](../README.md): never sample a write target.
