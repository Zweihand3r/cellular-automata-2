# Canvas image export

View export saves the current canvas at its drawing-buffer dimensions,
including the renderer's capped device pixel ratio. It never resizes the
canvas or simulation grid. It uses native `canvas.toBlob`, with no encoder
dependency or packed-cell readback.

PNG is the default. JPEG and WebP are offered when a cached one-pixel encoding
probe confirms native support. Every export also checks the returned Blob MIME
type, rejecting the browser's silent PNG fallback instead of writing a file
with the wrong extension. JPEG files use `.jpg`; PNG and WebP use `.png` and
`.webp`. JPEG/WebP quality is a clamped integer percentage from 1 to 100,
defaulting to 95, passed to the native encoder as 0.01 to 1. PNG ignores quality.
WebP's native quality setting does not promise a portable lossless encoding mode.

`AutomataEngine.captureImage(settings)` re-presents the latest composed output
texture through Flat or the selected 2.5D Plane/Planet presentation. This preserves
colors, Glow, Persistence, cell shapes, sizing, zoom, pan, fitting and projection.
Flat captures include the full-window zoomed grid and the visual Background in
any uncovered margins, using the same viewport transform as normal drawing.
Capture reuses composition unless spatial display has simulation steps pending
presentation. Plane and raised Planet surfaces then compose and present the final state,
including shadows; Plain Planet flushes its already-composed per-step effects
without advancing them again.
It does not advance Persistence history, step the simulation or advance Planet
rotation/camera damping. Brush/seed previews,
selection overlays and region outlines are omitted from the image.
Raised surfaces read the same current state for heights. Both forms retain
the current camera pose without updating damping or Planet spin. The independent
Seed Designer inspector is omitted and restored after capture.

Flat 2D also supports Selection export. Its bounds reuse the existing integer
cell-space rectangle. `getSelectionImageSize` computes output pixels from the
current fitted cell scale, device pixel ratio and zoom. The entire selection is
exported even when some selected cells are outside the current viewport; pan
does not change its dimensions. Selection is disabled without valid flat-grid
bounds, and clearing the selection or leaving flat view returns export to View.

`selectionImage.ts` draws the selected UV rectangle from the cached composed
texture into a temporary render target. Its dedicated presentation shader reuses
the existing cell shape/fill mask, so selection export preserves visual effects
without re-running composition or copying editing overlays. An asynchronous
readback is queued before yielding, then rows are flipped for a detached 2D
canvas and the same native image encoder is used. Temporary GPU resources are
released before awaiting readback, so an instrument switch can safely dispose
the renderer while the image finishes. Selection output is limited to the device's
texture dimensions and 16 megapixels; zooming out reduces the output size.

`VolumeAutomataEngine.captureImage(settings)` presents live simulation state
with the current camera and visual settings, hiding bounds and Seed Designer preview.
It does not step the simulation or update the camera controllers.

For View capture, both engines draw immediately before `captureCanvasImage` so
WebGL's default non-preserved drawing buffer remains usable. `toBlob` copies
the bitmap synchronously before encoding asynchronously. The normal editing
presentation is restored in the same task, including on capture failure.

React engine hooks register a lifecycle-bound source with
`useCanvasExportStore` and publish pixel dimensions after renderer resize.
The session-only store owns capture area, image format, remembered quality and
the shared Save action. It prevents overlapping exports and uses existing
notifications for feedback. Format and quality persist across panel closure and
instrument switches, but are not serialized in instrument snapshots. An in-flight
capture keeps its original frame, dimensions, format, quality and filename across panel
closure, resizing or an instrument switch. Blob URLs are released after download
starts.

The selection action menu's Save PNG command uses this same path with explicit
Selection/PNG options. It does not change the panel's area, format or quality.
The export panel and collapsed-header shortcut use the current panel settings.
