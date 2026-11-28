# Canvas image export and video recording

Image export saves single frames. [Video recording](#video-recording) captures
the View in real time with native browser encoders. [Selection GIF](#selection-gif)
records a Flat selection one frame per step with a local encoder. The Export
section's shared View/Selection area chooses between them; no third-party
encoder or muxer is used.

## Image export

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

`AutomataEngine.captureImage(settings)` re-presents the latest output through
Flat or the selected 2.5D form, preserving its active appearance and viewport.
See the [engine](../engine/README.md) for effect/shape/sizing availability.
Flat captures include the full-window zoomed grid and the visual Background in
any uncovered margins, using the same viewport transform as normal drawing.
Capture reuses composition unless spatial display has simulation steps pending
presentation. Plane and raised Planet surfaces then compose and present the final state,
including shadows; Plain Planet flushes its already-composed per-step effects
without advancing them again.
Capture never steps simulation or advances effects, camera damping, or Planet
spin. Raised heights use the same current state. Brush/seed previews, selection
overlays, region outlines, and the independent Designer inspector are omitted;
normal editing presentation is restored after capture.

Flat 2D also supports Selection export. Its bounds reuse the existing integer
cell-space rectangle. Output is bounds × Scale, a whole number of pixels per
cell (1–32) shared with [Selection GIF](#selection-gif), so every cell has the
same size and image and GIF always match. Auto Scale (the default) rounds the
on-screen cell size from `getSelectionImageSize` (fitted cell scale, device
pixel ratio and zoom); setting a value fixes it until Auto is turned back on.
The entire selection is exported even when some selected cells are outside the
current viewport; pan does not change its dimensions. Selection is disabled
without valid flat-grid bounds, and clearing the selection or leaving flat view
returns export to View.

`selectionImage.ts` draws the selected UV rectangle from the cached output
texture into a temporary render target, including a console raw-texture override.
Its dedicated presentation shader reuses
the existing cell shape/fill mask, so selection export preserves visual effects
without re-running composition or copying editing overlays. An asynchronous
readback is queued before yielding, then rows are flipped for a detached 2D
canvas and the same native image encoder is used. Temporary GPU resources are
released before awaiting readback, so an instrument switch can safely dispose
the renderer while the image finishes. Selection output is limited to the device's
texture dimensions and 16 megapixels; a lower Scale reduces the output size.

`VolumeAutomataEngine.captureImage(settings)` presents live simulation state
with the current camera and visual settings, hiding bounds and Seed Designer preview.
It does not step the simulation or update the camera controllers.

For View capture, both engines draw immediately before `captureCanvasImage` so
WebGL's default non-preserved drawing buffer remains usable. `toBlob` copies
the bitmap synchronously before encoding asynchronously. The normal editing
presentation is restored in the same task, including on capture failure.

React engine hooks register a lifecycle-bound source with
`useCanvasExportStore` and publish pixel dimensions after renderer resize.
The session-only store owns capture area, Selection Scale, image format,
remembered quality and the shared Save action. It prevents overlapping exports
and uses existing notifications for feedback. Format, quality and Scale persist
across panel closure and instrument switches, but are not serialized in
instrument snapshots.

The Export section keeps one composition: Area (View/Selection) with the
capture's size shown once — canvas pixels, or `cells → output pixels` for a
selection — then a Selection-only Scale row (Auto toggle plus px/cell), Image
(format, quality, Save) and Recording. Recording keeps its title and shape: the
first slot is the MP4/WebM selector for View or a fixed GIF chip for Selection,
and its detail shows format notes or live progress. The Auto-play on record
switch above the record row (on by default, session-only) presses Play when a
recording starts while paused, after the opening frame is captured, so a clip
starts on a chosen frame or seed. It uses the instrument's normal Play toggle, which Seed Designer
refuses, and leaves a flashing B0 rule (B0 without survival at the full
neighbour count) paused while the B0 safety pause is enabled.
Recording never follows playback otherwise: pausing later keeps recording, so
camera-only shots of a paused scene stay possible. Area appears only in Flat
2D, where selection capture exists; in 2.5D and Volume it is hidden and the
canvas size moves to the Image row. An in-flight
capture keeps its original frame, dimensions, format, quality and filename across panel
closure, resizing or an instrument switch. Blob URLs are released after download
starts.

The selection action menu's Save PNG command uses this same path with explicit
Selection/PNG options and the shared Scale. It does not change the panel's area,
format or quality.
The export panel and collapsed-header shortcut use the current panel settings.

## Video recording

[canvasRecording.ts](canvasRecording.ts) passes `canvas.captureStream(60)` to
the native `MediaRecorder`; there is no encoder or muxer dependency. Recording
is real time: the file contains what the canvas presented, timestamped as it was
composited, including dropped frames. A canvas that stops redrawing, such as
paused Flat playback, holds its last frame. Frame-exact offline rendering
(WebCodecs plus a muxer) is a separate, unimplemented option.

MP4 (H.264) is preferred and WebM (VP9/VP8) is the fallback. A format is offered
when `MediaRecorder.isTypeSupported` accepts one of its candidates in
[videoRecording.ts](../../constants/videoRecording.ts). The file extension follows
the container the recorder reports. Standard/High/Max set `videoBitsPerSecond`
from canvas pixels × 60 fps × bits per pixel, clamped to 4–80 Mbps. Encoded
chunks are collected each second and held in memory until Stop.

Recording uses the same canvas the user sees, so both engines'
`setRecordingPresentation(true)` hides the overlays image capture omits:
brush/seed previews, selection, region outlines and the Designer inspector,
plus Volume bounds and Designer preview. They return when recording ends. While
recording, 2.5D keeps presenting the scene with Designer open. Start re-presents
the latest output so a paused canvas still contributes a first frame. Stop
re-presents once more and waits two animation frames so the held frame lasts
until the stop time.

`useCanvasExportStore` owns status (`idle`, `recording`, `paused`, `saving`),
format, quality and the shared Start/Stop/Toggle actions used by the Export
section, its collapsed-header control, the app-shell `RecordingIndicator` and
Shift+R. The indicator sits top-left (below the FPS counter when shown) so
centered notifications never cover it. Like image settings, these are session-only and not in snapshots.
A recording is bound to the canvas element, not the engine: grid changes that
recreate the 2D engine on the same canvas continue it and reapply clean
presentation. It stops and saves when the canvas is replaced (instrument switch)
or its pixel size changes (window resize, panel docking, pixel ratio), because
mid-file resolution changes play back inconsistently. A hidden tab pauses the
recorder until the page is visible again. Recorder errors save what was
recorded. Image export stays available while recording.

Chrome records streaming-style files: fragmented MP4 (an empty `moov`, then
`moof`/`mdat` pairs) and WebM without Duration or Cues. Neither carries a total
duration or seek index, so many desktop players cannot seek them. On Stop,
[mp4Remux.ts](mp4Remux.ts) rewrites a fragmented MP4 as a standard one: `ftyp`,
a `moov` with complete sample tables and durations, then a single `mdat`. It
reads only box headers and fragment metadata; the output Blob references the
recorded sample bytes in order, without copying or re-encoding them. It handles
one track, default/explicit trun fields, composition offsets (with an edit list)
and 64-bit offsets beyond 4 GB. If rewriting fails, the original fragmented file
is saved. WebM is still saved as recorded and remains hard to seek in some
players. Long recordings cost memory (about 150 MB per minute at 20 Mbps).

## Selection GIF

With the Selection area (or the selection menu's Record GIF), recording writes a
looping GIF of the selected cells instead of video. The selection bounds are
locked at start; moving, resizing or clearing the selection afterwards does not
change the file. Flat 2D only; Volume and spatial views record View video.

`AutomataEngine.startSelectionCapture` reuses the image Selection shader through
`createSelectionFrameRenderer` in [selectionImage.ts](selectionImage.ts): after
each `render()` (every composition change), it draws the selection from composed
output into one persistent target and queues an asynchronous readback. Frames
are tagged `step` (from `step()`) or `edit` (paint, clear, seeds, visual
changes). The canvas, its overlays and the viewport are untouched, so pan, zoom
and editing previews stay visible and never reach the file. The engine ends the
capture with a reason when leaving Flat view, on grid resizes and on disposal;
the store then saves. Canvas resizes do not matter because the GIF size does not
depend on them.

[selectionGifRecording.ts](selectionGifRecording.ts) owns timing. The opening
frame is always taken. While playing, later frames come only from steps and each
advances by the step duration, so slow rendering never drops or stretches
generations. While paused, edits become
frames that last as long as they were on screen; hidden-tab time is excluded.
A frame is written only once its successor differs, so unchanged steps extend
it. The last frame lasts one step so loops do not hold on it.

[gifEncoder.ts](gifEncoder.ts) writes GIF89a with a NETSCAPE loop. Each frame
stores only the rectangle that changed, with unchanged pixels transparent over
the kept frame. Each frame has its own color table: exact (lossless) when its
changed pixels use at most 255–256 colors, otherwise a median-cut reduction over a
5-bit-per-channel histogram without dithering. GIF delays are hundredths of a
second; rounding is spread across frames so the average rate stays exact, and
delays below 2 hundredths are raised because browsers slow those to 100 ms, so
steps faster than 50 per second play at 50.

GIF size uses the shared Selection Scale and is locked while recording.
Encoding runs on the main thread, so frames are limited to about 1 megapixel,
and recordings stop and save at 1,500 frames or 64 MB.
