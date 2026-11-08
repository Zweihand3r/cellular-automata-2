# Scene controls

This directory composes 2.5D Scene editing over the existing 2D store.
[SceneControls.tsx](SceneControls.tsx) exposes shared rows for Home and the
Scene editor. [CompactSurfaceHeights.tsx](CompactSurfaceHeights.tsx) and
[SurfaceHeightControls.tsx](SurfaceHeightControls.tsx) provide compact/full
height editing. Keep behavior shared across those surfaces.

## State and visibility

- Form is Plane/Planet. Both share Cityscape/Landscape through `surfaceType`.
  Planet's independent `planetPlain` flag selects Plain without replacing the
  remembered raised surface. Plane ignores and retains that flag.
- [SurfaceControl.tsx](../../components/domain/scene/SurfaceControl.tsx)
  derives the active segment. Selecting a raised Planet surface updates its type
  and clears Plain atomically through existing store actions.
- Plain hides heights, palette/Clay, shadows, and Night while retaining their
  settings. Ground/platform are Plane-only; atmosphere/spin are Planet-only.
  Black background remains available for both forms, including Plain.
- Landscape alone exposes smoothing and palette blending. Auto blend follows
  height smoothing; Custom blend exposes its independent retained amount.
  Cityscape's Palette/Clay choice preserves Landscape's remembered blend.
- `setSceneClayEnabled` toggles only the override. `setSceneColorMode` chooses
  a palette blend and clears Clay atomically. A muted blend selector remains
  usable while Clay is on. Visual controls use `SceneClayNote` with a direct
  Turn off action while the override applies.

Names follow ownership: `surface*` means selection, lifecycle heights, or
color blending; `scene*` means form, ground, shadows, lighting, Clay, backdrop,
or camera. Defaults/options/ranges live in
[surface.ts](../../../constants/surface.ts) and
[scene.ts](../../../constants/scene.ts).

## Shared controls and actions

Height profiles use `CellMotionProfileControls` and its shared curve editor,
with the [shared profile modes](../../../simulation/README.md#lifecycle-and-presentation).
Keep CPU curve previews identical to shader curves. Height is presentation
configuration; editing it never rewrites lifecycle state.

The toolbar Scene slot replaces Flat's Tools slot. Its form/surface/Clay,
Ground-or-Atmosphere, and camera actions reuse
[domain/scene](../../components/domain/scene/). Changing visible view remounts
the toolbar to dismiss stale contexts while preserving the 2D engine.
Camera navigation/projection live in the separate shared Camera section;
Plane view presets are one-shot actions with no persistent selected state.

Outside 2.5D, the Scene editor returns to Home. Brush/selection editing remains
Flat-only, with settings retained. Seed Designer instead uses the engine's
independent flat inspector and suspends scene input without changing form.

See [control conventions](../../README.md), [engine presentation](../../../simulation/engine/README.md),
[spatial passes](../../../simulation/engine/core/README.md), and
[camera navigation](../../../simulation/camera/README.md) for their contracts.
