export type VideoRecordingFormat = 'mp4' | 'webm';
export type VideoRecordingQuality = 'standard' | 'high' | 'max';
export type VideoRecordingStatus = 'idle' | 'recording' | 'paused' | 'saving';

export type VideoRecordingSettings = {
  format: VideoRecordingFormat;
  quality: VideoRecordingQuality;
};

/** MIME candidates in preference order; the recorder reports the codec it actually chose. */
export const VIDEO_RECORDING_FORMATS = {
  mp4: {
    label: 'MP4',
    extension: 'mp4',
    mimeTypes: ['video/mp4;codecs=avc1', 'video/mp4'],
  },
  webm: {
    label: 'WebM',
    extension: 'webm',
    mimeTypes: ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'],
  },
} as const satisfies Record<VideoRecordingFormat, {
  label: string;
  extension: string;
  mimeTypes: readonly string[];
}>;

export const VIDEO_RECORDING_FORMAT_OPTIONS = Object.entries(VIDEO_RECORDING_FORMATS).map(
  ([value, { label }]) => ({ value: value as VideoRecordingFormat, label }),
);

/**
 * Encoder budget in bits per pixel per frame. Cell grids are dense, high-contrast
 * detail, so these sit well above typical camera-footage rates.
 */
export const VIDEO_RECORDING_QUALITIES = {
  standard: { label: 'Standard', bitsPerPixel: 0.08 },
  high: { label: 'High', bitsPerPixel: 0.16 },
  max: { label: 'Max', bitsPerPixel: 0.32 },
} as const satisfies Record<VideoRecordingQuality, {
  label: string;
  bitsPerPixel: number;
}>;

export const VIDEO_RECORDING_QUALITY_OPTIONS = Object.entries(VIDEO_RECORDING_QUALITIES).map(
  ([value, { label }]) => ({ value: value as VideoRecordingQuality, label }),
);

export const DEFAULT_VIDEO_RECORDING_FORMAT: VideoRecordingFormat = 'mp4';
export const DEFAULT_VIDEO_RECORDING_QUALITY: VideoRecordingQuality = 'high';
/** Upper capture rate; the canvas only contributes frames when it redraws. */
export const VIDEO_RECORDING_FRAME_RATE = 60;
export const MIN_VIDEO_RECORDING_BITRATE = 4_000_000;
export const MAX_VIDEO_RECORDING_BITRATE = 80_000_000;
/** Encoded data is collected at this interval rather than only when recording stops. */
export const VIDEO_RECORDING_TIMESLICE_MS = 1000;

/** GIF frames are encoded on the main thread, so their size and count stay bounded. */
export const MAX_GIF_PIXELS = 1_048_576;
export const MAX_GIF_FRAMES = 1500;
export const MAX_GIF_BYTES = 64 * 1024 * 1024;
