# Grid selection and regional readback

[GridRect](gridSelection.ts) uses integer cell coordinates, bottom-left origin,
and exclusive right/top bounds. No selection geometry is stored in screen
pixels. [ViewportController](../engine/core/ViewportController.ts) and
[viewportTransform](../shaders/viewportTransform.ts) share full-window fitted/
zoomed mapping with drawing, brush previews, and region outlines. Picking rejects
outside-grid points; active drags clamp in grid space.

## Tools and gestures

`activeCanvasTool` owns mutually exclusive None/Brush/Selection activation.
Sections, toolbar, and shortcuts share named actions; disabling the active tool
returns to None. Tool changes cancel gestures and require a new pointer press.
[useGridSelectionStore](../../state/useGridSelectionStore.ts) holds session
bounds/captures separately, so changing tools retains both.

In Flat Selection mode, left drag creates/moves a rectangle, its bottom-right
grip resizes with top-left fixed, middle drag pans, and Escape clears.
Grip rendering/hit testing share adaptive dimensions under fit/zoom/pan.
Outside Selection mode, the retained rectangle is visible but noninteractive.
Grid dimension changes clear bounds/captures. Clearing also blocks a held
gesture from recreating the selection.

Spatial views retain tool/bounds but hide editing sections/actions and guard
pointer/shortcut input. Designer's flat inspector is a separate viewport.
[Snapshots](../../state/snapshots/README.md) serialize Brush-or-None through
`brushEnabled`; Selection mode and geometry remain session-only.

Right-clicking an actual selected cell in Flat Selection mode reports client
coordinates to the React-owned context dialog. It offers shared selection
actions without performing UI or GPU reads in the pointer layer. Escape closes
the dialog without clearing the selection; outside/bounds/tool/view/zoom
changes dismiss it. Explicit close returns focus to the canvas. Dismissal
callbacks are scoped to an opening so stale callbacks cannot close newer menus.

## Capture and scheduling

`AutomataEngine.captureStateRegion(bounds)` intersects valid integer bounds
with the grid and rejects empty areas. Three.js asynchronous pixel-pack-buffer
readback returns exact RGBA bytes, actual bounds, and request-time grid
dimensions in a fresh Uint8Array; row zero is the bottom row. It neither steps
nor mutates simulation targets, and the result survives later steps/resizes.

Diagnostic preview reads at most 4 Hz while a Flat selection exists and its
preview is visible in the open panel's scroll area. Closing/collapsing the
panel/section, changing screens, scrolling out of view, or hiding the tab stops
scheduling. Already queued results are discarded when stale.
[engineSelectionReadback.ts](../engine/react/engineSelectionReadback.ts) and
[selectionReadbackGate.ts](../engine/react/selectionReadbackGate.ts) prevent
overlap across effect restarts. Unchanged bounds/state revisions skip reads;
revisions track writes/swaps, not display changes. Readback still consumes
transfer bandwidth and CPU conversion; simulation does not wait for preview.

Keep the last completed preview/counts while moving/resizing or on read errors.
The capture retains its original bounds; consumers requiring the current area
must compare them. Clear/grid changes remove it. Cursor visibility is
independent of preview scheduling.

[selectionPreview.ts](selectionPreview.ts) flips rows and derives counts/pixels
together: R=255 living, R=1..254 refractory, R=0 empty. Age/Trails/lineage remain
in captured bytes but are excluded from diagnostics. Never convert this preview
through one rule's C: a selection may span regions.

## Consumers and rendering

[selectionCapture.ts](selectionCapture.ts) exposes a lifecycle-bound one-shot
provider without leaking the engine or cached preview. Manual capture takes
priority over polling and captures Region A rule metadata alongside bytes.
[Pattern recording](../patterns/README.md) is its current consumer.

`SelectionActionsContent` is shared by section/canvas menus. Add to patterns
opens the Patterns-owned capture form; Save PNG uses [image export](../export/README.md)
with explicit Selection/PNG options, preserving panel preferences. Record GIF
starts or stops a [selection GIF](../export/README.md#selection-gif) without
changing the panel's area. Artwork
export reads current presentation pixels, independently of diagnostic/raw
cell-state captures.

`PreviewPass` draws the rectangle last, after seed/brush previews and region
outlines, outside Glow/Persistence. Navigation/overlay changes re-present cached
composition without advancing effects or simulation.
