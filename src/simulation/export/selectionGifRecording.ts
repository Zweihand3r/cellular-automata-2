import type {
  SelectionCaptureOptions,
  SelectionFrameKind,
} from '../engine/engineTypes';
import type { GridRect } from '../selection/gridSelection';
import type { CanvasRecording } from './canvasRecording';
import { createGifEncoder } from './gifEncoder';

type Playback = {
  isPlaying: boolean;
  speed: number;
};

export type SelectionGifOptions = {
  /** The instrument canvas whose lifetime bounds the recording. */
  canvas: HTMLCanvasElement;
  bounds: GridRect;
  pixelsPerCell: number;
  maxFrames: number;
  maxBytes: number;
  startCapture: (options: SelectionCaptureOptions) => () => void;
  getPlayback: () => Playback;
  /** Called once when recording cannot continue; the owner then stops and saves. */
  onEnd: (reason: string) => void;
};

/** A readback that never settles (e.g. context loss) must not block saving. */
const FRAME_READBACK_TIMEOUT_MS = 5000;

type PendingFrame = {
  pixels: Uint8Array;
  delayMs: number;
};

/**
 * Records a locked selection as a looping GIF, one frame per simulation step.
 * While playing, frames advance by the step duration rather than wall-clock
 * time, so slow rendering never drops or stretches generations. While paused,
 * edits become frames that last as long as they were on screen. A frame is
 * written only once its successor differs, so unchanged steps extend it.
 */
export function startSelectionGifRecording({
  canvas,
  bounds,
  pixelsPerCell,
  maxFrames,
  maxBytes,
  startCapture,
  getPlayback,
  onEnd,
}: SelectionGifOptions): CanvasRecording {
  const width = bounds.width * pixelsPerCell;
  const height = bounds.height * pixelsPerCell;
  const encoder = createGifEncoder(width, height);
  let pending: PendingFrame | null = null;
  let queue = Promise.resolve();
  let lastCapturedAt: number | null = null;
  let pausedAt: number | null = null;
  let timelineMs = 0;
  let stopped = false;
  let ended = false;

  const stepDurationMs = () => 1000 / Math.max(1, getPlayback().speed);
  const end = (reason: string) => {
    if (ended) return;
    ended = true;
    onEnd(reason);
  };

  const accept = (pixels: Uint8Array | null, gapMs: number) => {
    if (pending) pending.delayMs += gapMs;
    if (!pixels) return;
    if (!pending) {
      pending = { pixels, delayMs: 0 };
      return;
    }
    if (equalPixels(pixels, pending.pixels)) return;

    encoder.addFrame(pending.pixels, pending.delayMs);
    pending = { pixels, delayMs: 0 };
    if (encoder.getFrameCount() >= maxFrames) end('Frame limit reached');
    else if (encoder.getByteLength() >= maxBytes) end('Size limit reached');
  };

  const stopCapture = startCapture({
    bounds,
    pixelsPerCell,
    // The opening frame is always taken; later edits while playing appear in
    // the next step's frame instead.
    shouldCapture: (kind) => !stopped
      && (kind === 'step' || lastCapturedAt === null || !getPlayback().isPlaying),
    onFrame: (pixels, kind: SelectionFrameKind) => {
      const capturedAt = performance.now();
      const gapMs = lastCapturedAt === null ? 0
        : kind === 'step' && getPlayback().isPlaying ? stepDurationMs()
          : capturedAt - lastCapturedAt;
      lastCapturedAt = capturedAt;
      timelineMs += gapMs;
      // Readbacks resolve in render order; a failed one only lengthens the previous frame.
      queue = queue
        .then(() => withTimeout(pixels, FRAME_READBACK_TIMEOUT_MS))
        .then((frame) => accept(frame, gapMs), () => accept(null, gapMs));
    },
    onEnd: end,
  });

  return {
    canvas,
    width,
    height,
    getElapsedMs: () => timelineMs,
    getRecordedBytes: () => encoder.getByteLength(),
    isPaused: () => pausedAt !== null,
    // A hidden tab renders nothing; exclude that time from paused-edit gaps.
    pause: () => {
      pausedAt ??= performance.now();
    },
    resume: () => {
      if (pausedAt === null) return;
      if (lastCapturedAt !== null) lastCapturedAt += performance.now() - pausedAt;
      pausedAt = null;
    },
    stop: async () => {
      if (!stopped) {
        stopped = true;
        stopCapture();
        await queue;
        // The last frame lasts one step, so loops do not hold on it.
        if (pending) encoder.addFrame(pending.pixels, pending.delayMs + stepDurationMs());
        pending = null;
      }

      if (encoder.getFrameCount() === 0) throw new Error('No GIF frames were recorded.');
      return {
        blob: encoder.finish(),
        width,
        height,
        durationMs: encoder.getDurationMs(),
        extension: 'gif',
      };
    },
  };
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number) {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('Frame readback timed out.')), timeoutMs);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function equalPixels(left: Uint8Array, right: Uint8Array) {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}
