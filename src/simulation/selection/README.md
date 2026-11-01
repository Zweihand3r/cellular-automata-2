# Grid selection and regional state readback

`GridRect` uses integer cell coordinates with a bottom-left origin. Right and
top bounds are exclusive. The canvas pointer path reuses the engine's fitted,
zoomed viewport mapping; no selection geometry is stored in screen pixels.
`ViewportController` owns fitted scale, zoom, pan limits and both mapping
directions. It accepts coordinates normalized to the full window. Picking
rejects points outside the transformed grid; an active selection drag clamps
in grid space. Drawing shares `shaders/viewportTransform.ts`, so selection,
brush previews and region outlines extend into former fitted margins on zoom.
Viewport navigation, manual-grid window resizes and editing overlays re-present
the cached composed texture without advancing Persistence or simulation state.

`useInstrumentStore.activeCanvasTool` owns the mutually exclusive `none`, `brush`
and `selection` modes. Both section switches, the toolbar and shortcuts use the
same canvas-tool actions. Enabling one tool turns the other off; disabling the
active tool returns to `none` without restoring a previous tool. Tool changes end
active gestures and require a fresh pointer press before drawing again.
Clearing the selection also prevents a held gesture from recreating it.

The toolbar's Tools slot shows the current tool and expands into Pointer (`none`),
Selection and Brush radio options. Choosing the current option does not turn it
off. Right-clicking Brush opens its existing controls; Selection opens a context
with Clear selection. Right-clicks do not activate tools. Both the section and
toolbar use `useGridSelectionStore.clearSelection`, which delegates to the bounds
setter to clear the rectangle, capture and error without touching grid cells or
the active tool. Clear is disabled in the toolbar when there is no selection.

`useGridSelectionStore` holds session-only bounds and latest capture state, not
tool activation. Switching tools preserves brush settings, the selection bounds
and the last capture. In flat view outside Selection mode, the rectangle remains
visible but cannot be moved or resized and its hover grip stays hidden. The
diagnostic preview can continue reading its bounds while visible, including while
brushing.

With Selection active, left drag creates a rectangle or moves it when starting
inside; middle drag pans and Escape clears. Hovering the rectangle reveals an
inset L-shaped grip at its bottom-right corner. Its size, inset and stroke shrink
with the selection's shorter screen dimension, capped in CSS pixels. The renderer
and hit test share these dimensions, keeping the visible grip draggable under
fitting, zoom and pan.
Resizing snaps to cells, keeps the top-left fixed, and clamps to at least one cell
and the grid edge.
A grid dimension change clears the selection and capture.

The visible 2.5D mode shares this grid through spatial display but does not expose
brush or selection editing. Its camera controls replace the toolbar Tools slot;
brush/selection sections and catalogue brush/capture actions are hidden. The
active tool and bounds remain remembered for returning to 2D. Display changes
cancel active pointer gestures, and Flat-only shortcut/input guards remain
authoritative even when a tool is remembered.

Right-clicking an actual selected cell in flat Selection mode opens a React-owned
context dialog at the pointer, with Add to patterns, Save PNG and Clear selection.
The pointer layer only reports client coordinates; it neither opens UI nor reads GPU
state. Hit testing reuses the fitted/zoomed cell mapping, not resize-handle padding.
Brush right-erase and the non-interactive retained overlay outside Selection mode
are unchanged. The menu closes on outside click, Escape, bounds/tool/view changes
or zoom, and returns focus to the canvas on explicit close/Escape. Escape dismisses
the dialog without clearing the selection. Selection's section overflow exposes
the same Add shortcut beside its existing Clear action. Both shortcuts reuse the
Patterns-owned form in the same dialog; only choosing Add starts a pattern capture.
Save PNG exports the complete selected artwork through the shared image-export
action, without changing the export panel's format, quality or area. It also
appears in the section overflow. It uses composed display pixels, independently
of the diagnostic preview and raw cell-state capture. See
[canvas image export](../export/README.md) for sizing and rendering details.
Dismissal is scoped to each opening so an older callback cannot close a newer menu.

Snapshots keep the existing serialized `brushEnabled` boolean: capture derives it
from `activeCanvasTool === 'brush'`, and restore maps it to `brush` or `none`.
Selection mode and geometry are not serialized, and there is no duplicate enabled
flag in the runtime stores. This keeps the current snapshot schema unchanged.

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
Dimensions are the section summary's title; live and refractory counts are its
color-coded detail instead of the origin. Counts and preview pixels are derived
together from the last completed capture, with no additional GPU reads or scans.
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

`selectionCapture.ts` exposes a lifecycle-bound one-shot capture provider for
other modules without exposing the engine instance or depending on the preview's
cached data. Pattern recording is its first consumer; it captures Region A rule
metadata alongside the request. The shared readback gate prioritizes manual
capture over preview polling and prevents overlapping GPU reads.
Regional seed/brush application remains a future consumer of these cell-space
bounds and captures.
