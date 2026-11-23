import {
  MAX_VIDEO_RECORDING_BITRATE,
  MIN_VIDEO_RECORDING_BITRATE,
  VIDEO_RECORDING_FORMAT_OPTIONS,
  VIDEO_RECORDING_FORMATS,
  VIDEO_RECORDING_FRAME_RATE,
  VIDEO_RECORDING_QUALITIES,
  VIDEO_RECORDING_TIMESLICE_MS,
  type VideoRecordingFormat,
  type VideoRecordingQuality,
  type VideoRecordingSettings,
} from '../../constants/videoRecording';
import { clamp } from '../../utilities/numberUtils';
import type { CanvasPixelSize } from './canvasImage';
import { remuxFragmentedMp4 } from './mp4Remux';

export type CanvasRecordingResult = CanvasPixelSize & {
  blob: Blob;
  durationMs: number;
  extension: string;
};

export type CanvasRecording = CanvasPixelSize & {
  readonly canvas: HTMLCanvasElement;
  /** Recorded time, excluding pauses. */
  getElapsedMs: () => number;
  getRecordedBytes: () => number;
  isPaused: () => boolean;
  pause: () => void;
  resume: () => void;
  /** Resolves once the recorder has flushed every chunk into one file. */
  stop: () => Promise<CanvasRecordingResult>;
};

/**
 * Records presented canvas frames in real time with the native MediaRecorder.
 * The browser timestamps frames as the canvas is composited, so a canvas that
 * stops redrawing holds its last frame instead of producing new ones.
 */
export function startCanvasRecording(
  canvas: HTMLCanvasElement,
  { format, quality }: VideoRecordingSettings,
  onError: (message: string) => void,
): CanvasRecording {
  const { label, extension } = VIDEO_RECORDING_FORMATS[format];
  const mimeType = resolveRecordingMimeType(format);
  const { width, height } = canvas;

  if (!mimeType) throw new Error(`This browser cannot record ${label} video.`);
  if (width <= 0 || height <= 0) throw new Error('The canvas is not ready for recording.');

  const stream = canvas.captureStream(VIDEO_RECORDING_FRAME_RATE);
  let recorder: MediaRecorder;

  try {
    recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: getVideoBitsPerSecond(width, height, quality),
    });
  } catch {
    stopStream(stream);
    throw new Error(`This browser cannot record ${label} video.`);
  }

  const chunks: Blob[] = [];
  let recordedBytes = 0;
  let elapsedMs = 0;
  let resumedAt = performance.now();
  // Created up front so an error-driven stop is still observed by a later stop().
  const stopped = new Promise<void>((resolve) => {
    recorder.addEventListener('stop', () => resolve(), { once: true });
  });

  recorder.addEventListener('dataavailable', ({ data }) => {
    if (data.size <= 0) return;
    chunks.push(data);
    recordedBytes += data.size;
  });
  recorder.addEventListener('error', () => {
    onError(`${label} recording failed. Video recorded so far will still be saved.`);
  });

  try {
    recorder.start(VIDEO_RECORDING_TIMESLICE_MS);
  } catch {
    stopStream(stream);
    throw new Error(`Could not start ${label} recording.`);
  }

  const getElapsedMs = () => elapsedMs
    + (recorder.state === 'recording' ? performance.now() - resumedAt : 0);

  return {
    canvas,
    width,
    height,
    getElapsedMs,
    getRecordedBytes: () => recordedBytes,
    isPaused: () => recorder.state === 'paused',
    pause: () => {
      if (recorder.state !== 'recording') return;
      elapsedMs = getElapsedMs();
      recorder.pause();
    },
    resume: () => {
      if (recorder.state !== 'paused') return;
      resumedAt = performance.now();
      recorder.resume();
    },
    stop: async () => {
      elapsedMs = getElapsedMs();
      if (recorder.state !== 'inactive') recorder.stop();
      await stopped;
      stopStream(stream);

      const type = recorder.mimeType || mimeType;
      const recorded = new Blob(chunks, { type });
      if (recorded.size === 0) throw new Error('No video frames were recorded.');
      const fileExtension = getRecordingExtension(type, extension);
      return {
        blob: fileExtension === 'mp4' ? await makeMp4Seekable(recorded) : recorded,
        width,
        height,
        durationMs: elapsedMs,
        extension: fileExtension,
      };
    },
  };
}

/**
 * Chrome records fragmented MP4 without a duration or index, which many
 * players cannot seek. If rewriting fails, the recorder's file still plays.
 */
async function makeMp4Seekable(recorded: Blob) {
  try {
    return await remuxFragmentedMp4(recorded);
  } catch (error) {
    console.warn('Could not rewrite the MP4 recording for seeking.', error);
    return recorded;
  }
}

let supportedFormats: readonly VideoRecordingFormat[] | null = null;

export function getSupportedVideoRecordingFormats() {
  supportedFormats ??= VIDEO_RECORDING_FORMAT_OPTIONS
    .map(({ value }) => value)
    .filter((format) => resolveRecordingMimeType(format) !== null);
  return supportedFormats;
}

export function formatRecordingDuration(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}

export function formatRecordingSize(bytes: number) {
  const megabytes = bytes / (1024 * 1024);
  return megabytes < 10 ? `${megabytes.toFixed(1)} MB` : `${Math.round(megabytes)} MB`;
}

function resolveRecordingMimeType(format: VideoRecordingFormat) {
  if (
    typeof MediaRecorder === 'undefined'
    || typeof HTMLCanvasElement === 'undefined'
    || typeof HTMLCanvasElement.prototype.captureStream !== 'function'
  ) {
    return null;
  }

  return VIDEO_RECORDING_FORMATS[format].mimeTypes.find(
    (type) => MediaRecorder.isTypeSupported(type),
  ) ?? null;
}

function getVideoBitsPerSecond(width: number, height: number, quality: VideoRecordingQuality) {
  const { bitsPerPixel } = VIDEO_RECORDING_QUALITIES[quality];
  return Math.round(clamp(
    width * height * VIDEO_RECORDING_FRAME_RATE * bitsPerPixel,
    MIN_VIDEO_RECORDING_BITRATE,
    MAX_VIDEO_RECORDING_BITRATE,
  ));
}

/** Name the file after the container the browser actually wrote. */
function getRecordingExtension(mimeType: string, fallback: string) {
  const container = mimeType.split(';')[0].trim().toLowerCase();
  if (container === 'video/mp4') return 'mp4';
  if (container === 'video/webm') return 'webm';
  if (container === 'video/x-matroska') return 'mkv';
  return fallback;
}

function stopStream(stream: MediaStream) {
  for (const track of stream.getTracks()) track.stop();
}
