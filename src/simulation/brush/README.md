# Brush masks and stamps

Brushes edit the live 2D grid in Flat view. [brushTypes.ts](brushTypes.ts)
separates footprint from payload: square/diamond/circle primitives,
procedural `custom`, and fixed `pattern` footprints can stamp Alive, Trails,
or Refractory data. Native Volume has no brush path.

Primitives stay quick draw tools. Richer procedural or local brushes belong in
[Brush Designer](../../controls/screens/BrushDesignerScreen.tsx) as `custom`
seed-module footprints. Future persistent tools such as emitters should reuse
these masks, previews, and pattern placement rather than a parallel path.

## Footprints and payloads

- [brushMasks.ts](brushMasks.ts) creates masks and stable cache keys.
  Custom brushes reuse [seed pattern modules](../seeding/README.md) over
  local brush-sized bounds; parameter validation uses those same definitions.
- Fixed brush masks use the transformed pattern's occupied cells, flipped
  from top-down source rows to bottom-up texture rows. They are binary
  coverage: the selected stamp payload supplies state and phase. Whole-grid
  fixed seeds instead preserve source states.
- [brushStamp.ts](brushStamp.ts) resolves configured Age/Trails steps and
  refractory countdown into a validated payload. Split-rule payloads use the
  maximum active C; the shader clamps countdown to the destination region,
  where C2 has no refractory state. Refractory payloads use waiting Trails
  phase zero for after-refractory onset. Explicit Trails stamps keep their
  selected phase.
- [BrushPass.ts](../engine/core/BrushPass.ts) uploads mask/payload uniforms;
  [brushFragment.ts](../shaders/brushFragment.ts) performs the GPU write.
  Share the [cell encoding](../README.md). Default Alive uses one Age step;
  explicit stamps may select another phase. Right-erase clears all channels
  only within occupied mask cells.

## Input and settings

[enginePointerInput.ts](../engine/react/enginePointerInput.ts) maps pointers
through the fitted/zoomed viewport. Left paints; right erases. Stroke stamps on
press/movement, deduplicating unchanged cell/settings; Continuous reapplies
while held through the animation-frame path. Simulation Burst is a separate
transport command, not a brush application mode.

Changing tool/view or losing an active gesture must end pointer application.
Spatial views retain brush settings but disable editing. Tool activation is
shared with [selection](../selection/README.md); use the existing canvas-tool
actions rather than an independent enabled flag.

[brushSlice.ts](../../state/instrument/brushSlice.ts) owns settings and named
actions. Designer edits must not silently select Custom over an active
primitive; explicit Use custom activates it. Fixed selection waits for payload
loading through [patternPayloadActions.ts](../../state/patternPayloadActions.ts).
The newest target request wins.

## Previews

Canvas preview infrastructure is reusable. Primitive previews can use adaptive
borders; custom/fixed previews show actual affected mask cells. Keep mask
orientation, footprint, clipping, and selected payload aligned with the write.
Preview visibility changes presentation only.

Portable fixed-brush dependencies are defined by
[snapshots](../../state/snapshots/README.md). Runtime catalogue/loading and
user-pattern ownership are documented under [patterns](../patterns/README.md).
