# Grid selection and regional state readback

`GridRect` uses integer cell coordinates with a bottom-left origin. Right and
top bounds are exclusive. The canvas pointer path reuses the engine's fitted,
zoomed viewport mapping; no selection geometry is stored in screen pixels.

`useGridSelectionStore` holds session-only cursor, bounds and latest capture
state. Enabling selection suspends brush input without changing brush settings.
Left drag creates a rectangle or moves it when starting inside; middle drag pans
and Escape clears. Hovering the rectangle reveals an inset L-shaped grip at its
bottom-right corner. Its size, inset and stroke shrink with the selection's
shorter screen dimension, capped in CSS pixels. The renderer and hit test share
these dimensions, keeping the visible grip draggable under fitting, zoom and pan.
Resizing snaps to cells, keeps the top-left fixed, and clamps to at least one cell
and the grid edge.
A grid dimension change clears the selection and capture.

`AutomataEngine.captureStateRegion(bounds)` intersects valid integer bounds with
the current grid and rejects empty or invalid areas. It returns a Promise using
Three.js's asynchronous pixel-pack-buffer readback, avoiding a synchronous GPU
wait. Each request captures the current simulation target into a new `Uint8Array`.
The result includes actual bounds and the grid dimensions at request time. Every
cell keeps its exact R/G/B/A bytes; row zero is the bottom row. The method does not
advance simulation or mutate the ping-pong targets. Captures remain valid
independently of later engine steps or grid resizes.

The Selection section's diagnostic preview reads at most 4 Hz, only with a
selection in flat mode and its preview visible in the open panel's scroll area.
Without a selection, no readback timer or GPU read is started. Closing the panel,
collapsing Selection, changing screens, scrolling the preview out of view or hiding
the tab stops scheduling reads. An already queued read can finish but its result is
discarded. A shared in-flight guard prevents overlapping reads even across effect
restarts, and stale bounds/engine completions are ignored. Unchanged state and
bounds skip readback: state revisions track target swaps, clear, resize and direct
seed writes, not display-only changes. Asynchronous readback still uses transfer
bandwidth and CPU preview conversion while active; it is not a zero-cost GPU
operation. The simulation does not wait for the preview.

Turning off the cursor keeps the bounds; a visible preview still follows those
bounds. Moving or resizing keeps the last completed capture and its counts visible
until a matching readback replaces it.
The retained capture carries its original bounds; consumers that need the current
selection must compare those bounds. Clearing the selection or changing grid
dimensions clears the capture. Readback errors leave the last preview visible.
`createSelectionPreviewPixels` flips rows for the canvas preview and shows R=255
as live, R=1–254 as refractory, and R=0 as empty. Age, Trails and lineage are
retained in the capture but excluded from this preview. No single-rule source-state
conversion is performed: a
selection can cross regions whose rules have different state counts.

The rectangle is a transparent final overlay owned by `PreviewPass`, after
seed/brush previews and region outlines. It stays outside Glow and Persistence
and follows the same fitted scale, viewport origin and zoom uniforms.

Pattern encoding, library persistence and seed/brush application are future
consumers of these cell-space bounds and captures.
