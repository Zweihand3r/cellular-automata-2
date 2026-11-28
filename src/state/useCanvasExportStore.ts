import { useEffect, useState } from 'react';
import { create } from 'zustand';
import type { InstrumentMode } from '../constants/instrumentModes';
import {
  DEFAULT_IMAGE_EXPORT_FORMAT,
  DEFAULT_IMAGE_EXPORT_QUALITY,
  IMAGE_EXPORT_FORMATS,
  MAX_SELECTION_IMAGE_PIXELS,
  MAX_SELECTION_PIXELS_PER_CELL,
  type ImageExportArea,
  type ImageExportFormat,
  type ImageExportSettings,
} from '../constants/imageExport';
import {
  DEFAULT_VIDEO_RECORDING_FORMAT,
  DEFAULT_VIDEO_RECORDING_QUALITY,
  MAX_GIF_BYTES,
  MAX_GIF_FRAMES,
  MAX_GIF_PIXELS,
  VIDEO_RECORDING_FORMATS,
  type VideoRecordingFormat,
  type VideoRecordingQuality,
  type VideoRecordingStatus,
} from '../constants/videoRecording';
import type {
  SelectionCaptureOptions,
  SelectionImageRequest,
} from '../simulation/engine/engineTypes';
import {
  clampImageExportQuality,
  getSupportedImageExportFormats,
  type CanvasPixelSize,
  type CanvasImageCapture,
} from '../simulation/export/canvasImage';
import {
  formatRecordingDuration,
  getSupportedVideoRecordingFormats,
  startCanvasRecording,
  type CanvasRecording,
} from '../simulation/export/canvasRecording';
import { startSelectionGifRecording } from '../simulation/export/selectionGifRecording';
import { getVolumeMaxNeighborCount } from '../constants/volumeDefaults';
import {
  hasFlashingZeroNeighborBirth,
  hasSplitFlashingZeroNeighborBirth,
} from '../simulation/rules/ruleSafety';
import type { GridRect } from '../simulation/selection/gridSelection';
import { downloadBlob } from '../utilities/downloadUtils';
import { clampInteger } from '../utilities/numberUtils';
import { useGridSelectionStore } from './useGridSelectionStore';
import { useInstrumentStore } from './useInstrumentStore';
import { notify, notifyError } from './useNotificationStore';
import { useUiStore } from './useUiStore';
import { useVolumeInstrumentStore } from './useVolumeInstrumentStore';

type CanvasExportSource = {
  canvas: HTMLCanvasElement;
  instrumentMode: InstrumentMode;
  captureImage: (settings: ImageExportSettings, selection?: SelectionImageRequest) => Promise<CanvasImageCapture>;
  /** On-screen selection size at the current zoom; the Auto Scale reference. */
  getSelectionSize?: (bounds: GridRect) => CanvasPixelSize | null;
  /** Keeps editing overlays off the shared canvas while a View recording owns it. */
  setRecordingPresentation: (active: boolean) => void;
  /** Flat 2D only: per-frame selection capture for GIF recording. */
  startSelectionCapture?: (options: SelectionCaptureOptions) => () => void;
};

type SaveImageOptions = { area?: ImageExportArea; format?: ImageExportFormat };
type StartRecordingOptions = { area?: ImageExportArea };

type ActiveRecording = {
  session: CanvasRecording;
  /** View records the canvas as video; Selection records a GIF. */
  area: ImageExportArea;
  instrumentMode: InstrumentMode;
  label: string;
  startedAt: Date;
  stopWatchingVisibility: () => void;
};

type FinishRecordingOptions = {
  /** Leads the saved notification when recording ended without the Stop action. */
  reason?: string;
  /** Re-present before stopping so a held video frame lasts until the stop time. */
  finalFrame?: boolean;
};

export type CanvasRecordingProgress = {
  elapsedMs: number;
  bytes: number;
};

type CanvasExportState = {
  size: CanvasPixelSize | null;
  /** On-screen selection size at the current zoom, or null without a Flat selection. */
  selectionSize: CanvasPixelSize | null;
  instrumentMode: InstrumentMode | null;
  isExporting: boolean;
  area: ImageExportArea;
  format: ImageExportFormat;
  quality: number;
  supportedFormats: readonly ImageExportFormat[];
  videoFormat: VideoRecordingFormat;
  videoQuality: VideoRecordingQuality;
  supportedVideoFormats: readonly VideoRecordingFormat[];
  /** Whole pixels per cell for Selection image and GIF; null is Auto (follows zoom). */
  selectionPixelsPerCell: number | null;
  recordingStatus: VideoRecordingStatus;
  recordingArea: ImageExportArea | null;
  /** Press Play when a recording starts while paused, so it opens on that frame. */
  playOnRecord: boolean;
  setArea: (area: ImageExportArea) => void;
  setFormat: (format: ImageExportFormat) => void;
  setQuality: (quality: number) => void;
  saveImage: (options?: SaveImageOptions) => Promise<void>;
  saveSelectionPng: () => Promise<void>;
  setVideoFormat: (format: VideoRecordingFormat) => void;
  setVideoQuality: (quality: VideoRecordingQuality) => void;
  setSelectionPixelsPerCell: (pixelsPerCell: number) => void;
  setSelectionScaleAuto: (auto: boolean) => void;
  setPlayOnRecord: (enabled: boolean) => void;
  startRecording: (options?: StartRecordingOptions) => void;
  stopRecording: () => Promise<void>;
  toggleRecording: () => void;
  toggleSelectionGif: () => void;
};

const RECORDING_PROGRESS_INTERVAL_MS = 250;
const FINAL_FRAME_TIMEOUT_MS = 100;
const GIF_LABEL = 'GIF';

let source: CanvasExportSource | null = null;
let recording: ActiveRecording | null = null;

export const useCanvasExportStore = create<CanvasExportState>((set, get) => ({
  size: null,
  selectionSize: null,
  instrumentMode: null,
  isExporting: false,
  area: 'view',
  format: DEFAULT_IMAGE_EXPORT_FORMAT,
  quality: DEFAULT_IMAGE_EXPORT_QUALITY,
  supportedFormats: [DEFAULT_IMAGE_EXPORT_FORMAT],
  videoFormat: DEFAULT_VIDEO_RECORDING_FORMAT,
  videoQuality: DEFAULT_VIDEO_RECORDING_QUALITY,
  supportedVideoFormats: [],
  selectionPixelsPerCell: null,
  recordingStatus: 'idle',
  recordingArea: null,
  playOnRecord: true,
  setArea: (area) => {
    if (get().recordingStatus !== 'idle') return;
    if (area === 'view' || get().selectionSize) set({ area });
  },
  setFormat: (format) => {
    if (get().supportedFormats.includes(format)) set({ format });
  },
  setQuality: (quality) => set({ quality: clampImageExportQuality(quality) }),
  saveSelectionPng: () => get().saveImage({ area: 'selection', format: 'png' }),
  saveImage: async (options = {}) => {
    if (get().isExporting) return;
    const capturedSource = source;

    if (!capturedSource || !get().size) {
      notifyError('The canvas is not ready for image export.');
      return;
    }

    const state = get();
    const area = options.area ?? state.area;
    const format = options.format ?? state.format;
    const quality = state.quality;
    const bounds = area === 'selection' ? useGridSelectionStore.getState().bounds : null;
    if (area === 'selection' && (!bounds || !state.selectionSize)) {
      notifyError('Select cells in the flat grid to export a selection image.');
      return;
    }

    let selection: SelectionImageRequest | undefined;
    if (bounds) {
      const pixelsPerCell = getSelectionPixelsPerCell(state.selectionPixelsPerCell, bounds, state.selectionSize);
      if (!isSelectionImageSizeAllowed(getSelectionOutputSize(bounds, pixelsPerCell))) {
        notifyError('The selection image is too large. Lower the Scale or select fewer cells.');
        return;
      }
      selection = { bounds: { ...bounds }, pixelsPerCell };
    }

    set({ isExporting: true });
    const { label, extension } = IMAGE_EXPORT_FORMATS[format];
    const filename = createExportFilename(
      capturedSource.instrumentMode,
      extension,
      area === 'selection' ? '-selection' : '',
    );

    try {
      const { blob, width, height } = await capturedSource.captureImage({ format, quality }, selection);
      downloadBlob(blob, filename);
      notify(`${label} download started · ${width} × ${height} px`);
    } catch (error) {
      notifyError(error instanceof Error ? error.message : `Could not export the ${label} image.`);
    } finally {
      set({ isExporting: false });
    }
  },
  setVideoFormat: (videoFormat) => {
    if (get().supportedVideoFormats.includes(videoFormat)) set({ videoFormat });
  },
  setVideoQuality: (videoQuality) => set({ videoQuality }),
  setSelectionPixelsPerCell: (pixelsPerCell) => {
    // A running GIF keeps the size it started with.
    if (get().recordingArea === 'selection') return;
    set({ selectionPixelsPerCell: clampInteger(pixelsPerCell, 1, MAX_SELECTION_PIXELS_PER_CELL) });
  },
  setSelectionScaleAuto: (auto) => {
    const { recordingArea, selectionPixelsPerCell, selectionSize } = get();
    if (recordingArea === 'selection') return;
    // Leaving Auto keeps the scale it was showing.
    set({
      selectionPixelsPerCell: auto ? null : getSelectionPixelsPerCell(
        selectionPixelsPerCell,
        useGridSelectionStore.getState().bounds,
        selectionSize,
      ),
    });
  },
  setPlayOnRecord: (playOnRecord) => set({ playOnRecord }),
  startRecording: (options = {}) => {
    if (recording || get().recordingStatus !== 'idle') return;
    const area = options.area ?? get().area;
    const started = area === 'selection' ? startSelectionGif() : startViewVideo();
    if (!started) return;

    recording = started;
    set({ recordingStatus: 'recording', recordingArea: area });
    notify(`Recording ${started.label} · ${started.session.width} × ${started.session.height} px`);
    if (get().playOnRecord) playFromCurrentFrame(started.instrumentMode);
  },
  stopRecording: () => finishRecording(),
  toggleRecording: () => {
    if (get().recordingStatus === 'idle') {
      get().startRecording();
    } else {
      void get().stopRecording();
    }
  },
  toggleSelectionGif: () => {
    const { recordingArea, recordingStatus } = get();
    if (recordingStatus === 'idle') get().startRecording({ area: 'selection' });
    else if (recordingArea === 'selection') void get().stopRecording();
  },
}));

/** Re-renders while recording so elapsed time and size stay current. */
export function useCanvasRecordingProgress(): CanvasRecordingProgress | null {
  const active = useCanvasExportStore((state) => state.recordingStatus !== 'idle');
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    const interval = window.setInterval(
      () => setTick((tick) => tick + 1),
      RECORDING_PROGRESS_INTERVAL_MS,
    );
    return () => window.clearInterval(interval);
  }, [active]);

  const session = active ? recording?.session : null;
  return session
    ? { elapsedMs: session.getElapsedMs(), bytes: session.getRecordedBytes() }
    : null;
}

/** A set Scale wins; Auto rounds the selection's on-screen cell size. */
export function getSelectionPixelsPerCell(
  explicit: number | null,
  bounds: GridRect | null,
  selectionSize: CanvasPixelSize | null,
) {
  if (explicit !== null) return explicit;
  if (!bounds || !selectionSize) return 1;
  return clampInteger(Math.round(selectionSize.width / bounds.width), 1, MAX_SELECTION_PIXELS_PER_CELL);
}

export function getSelectionOutputSize(bounds: GridRect, pixelsPerCell: number): CanvasPixelSize {
  return { width: bounds.width * pixelsPerCell, height: bounds.height * pixelsPerCell };
}

export function isSelectionImageSizeAllowed({ width, height }: CanvasPixelSize) {
  return width * height <= MAX_SELECTION_IMAGE_PIXELS;
}

export function isGifSizeAllowed({ width, height }: CanvasPixelSize) {
  return width * height <= MAX_GIF_PIXELS;
}

/** Engine hooks own registration; the store never owns or disposes an engine. */
export function registerCanvasExportSource(next: CanvasExportSource) {
  source = next;
  useCanvasExportStore.setState({ instrumentMode: next.instrumentMode, size: null, selectionSize: null, area: 'view' });
  // Grid changes recreate the engine on the same canvas; View recording continues there.
  if (recording?.area === 'view' && recording.session.canvas === next.canvas) {
    next.setRecordingPresentation(true);
  }
  const unsubscribeSelection = useGridSelectionStore.subscribe((state, previous) => {
    if (state.bounds !== previous.bounds) updateCanvasExportSize(next.canvas);
  });
  void getSupportedImageExportFormats().then((supportedFormats) => {
    useCanvasExportStore.setState({ supportedFormats });
  });
  syncSupportedVideoFormats();

  return () => {
    unsubscribeSelection();
    // A replacement for the same canvas registers in the same commit, so only
    // a canvas that is gone afterwards (an instrument switch) ends the recording.
    queueMicrotask(() => {
      if (recording?.session.canvas === next.canvas && source?.canvas !== next.canvas) {
        void finishRecording({ reason: 'Canvas changed', finalFrame: false });
      }
    });
    if (source !== next) return;
    source = null;
    useCanvasExportStore.setState({ instrumentMode: null, size: null, selectionSize: null, area: 'view' });
  };
}

export function updateCanvasExportSize(canvas: HTMLCanvasElement) {
  if (source?.canvas !== canvas) return;
  const { width, height } = canvas;
  const size = width > 0 && height > 0 ? { width, height } : null;
  const bounds = useGridSelectionStore.getState().bounds;
  const selectionSize = size && bounds ? source.getSelectionSize?.(bounds) ?? null : null;
  const state = useCanvasExportStore.getState();
  const previous = state.size;
  const previousSelection = state.selectionSize;
  // A running recording keeps its area even if the selection disappears.
  const area = selectionSize || state.recordingStatus !== 'idle' ? state.area : 'view';

  if (previous?.width !== size?.width || previous?.height !== size?.height
    || previousSelection?.width !== selectionSize?.width || previousSelection?.height !== selectionSize?.height) {
    useCanvasExportStore.setState({ size, selectionSize, area });
  }

  const session = recording?.area === 'view' ? recording.session : null;
  if (session?.canvas === canvas && size
    && (size.width !== session.width || size.height !== session.height)) {
    // Mid-file resolution changes play back inconsistently, so each file keeps one size.
    void finishRecording({ reason: 'Canvas resized', finalFrame: false });
  }
}

function startViewVideo(): ActiveRecording | null {
  const state = useCanvasExportStore.getState();
  const capturedSource = source;

  if (!capturedSource || !state.size) {
    notifyError('The canvas is not ready for recording.');
    return null;
  }

  const { videoFormat: format, videoQuality: quality } = state;
  const { label } = VIDEO_RECORDING_FORMATS[format];
  let session: CanvasRecording;

  try {
    session = startCanvasRecording(capturedSource.canvas, { format, quality }, (message) => {
      if (recording?.session !== session) return;
      notifyError(message);
      void finishRecording({ finalFrame: false });
    });
  } catch (error) {
    notifyError(error instanceof Error ? error.message : `Could not start ${label} recording.`);
    return null;
  }

  // Also supplies a first frame when a paused canvas would not otherwise redraw.
  capturedSource.setRecordingPresentation(true);
  return {
    session,
    area: 'view',
    instrumentMode: capturedSource.instrumentMode,
    label,
    startedAt: new Date(),
    stopWatchingVisibility: watchPageVisibility(session),
  };
}

function startSelectionGif(): ActiveRecording | null {
  const state = useCanvasExportStore.getState();
  const capturedSource = source;
  const bounds = useGridSelectionStore.getState().bounds;

  if (!capturedSource?.startSelectionCapture || !bounds || !state.selectionSize) {
    notifyError('Select cells in the flat grid to record a GIF.');
    return null;
  }

  const pixelsPerCell = getSelectionPixelsPerCell(state.selectionPixelsPerCell, bounds, state.selectionSize);
  if (!isGifSizeAllowed(getSelectionOutputSize(bounds, pixelsPerCell))) {
    notifyError('The selection is too large for a GIF. Lower the Scale or select fewer cells.');
    return null;
  }

  let session: CanvasRecording;
  try {
    session = startSelectionGifRecording({
      canvas: capturedSource.canvas,
      bounds: { ...bounds },
      pixelsPerCell,
      maxFrames: MAX_GIF_FRAMES,
      maxBytes: MAX_GIF_BYTES,
      startCapture: capturedSource.startSelectionCapture,
      getPlayback: () => {
        const { isPlaying, speed } = useInstrumentStore.getState();
        return { isPlaying, speed };
      },
      onEnd: (reason) => {
        if (recording?.session === session) void finishRecording({ reason, finalFrame: false });
      },
    });
  } catch (error) {
    notifyError(error instanceof Error ? error.message : 'Could not start GIF recording.');
    return null;
  }

  return {
    session,
    area: 'selection',
    instrumentMode: capturedSource.instrumentMode,
    label: GIF_LABEL,
    startedAt: new Date(),
    stopWatchingVisibility: watchPageVisibility(session),
  };
}

async function finishRecording({ reason, finalFrame = true }: FinishRecordingOptions = {}) {
  const active = recording;
  if (!active || useCanvasExportStore.getState().recordingStatus === 'saving') return;

  const { session, label, area } = active;
  useCanvasExportStore.setState({ recordingStatus: 'saving' });
  active.stopWatchingVisibility();

  try {
    if (area === 'view' && finalFrame && !session.isPaused()) {
      getRecordingSource(session)?.setRecordingPresentation(true);
      await waitForPresentedFrame();
    }

    const { blob, width, height, durationMs, extension } = await session.stop();
    downloadBlob(blob, createExportFilename(
      active.instrumentMode,
      extension,
      area === 'selection' ? '-selection' : '',
      active.startedAt,
    ));
    notify([
      reason,
      `${label} download started`,
      `${width} × ${height} px`,
      formatRecordingDuration(durationMs),
    ].filter(Boolean).join(' · '));
  } catch (error) {
    notifyError(error instanceof Error ? error.message : `Could not save the ${label} recording.`);
  } finally {
    recording = null;
    if (area === 'view') getRecordingSource(session)?.setRecordingPresentation(false);
    // A selection cleared during a GIF leaves nothing to capture, so return to View.
    const { area: panelArea, selectionSize } = useCanvasExportStore.getState();
    useCanvasExportStore.setState({
      recordingStatus: 'idle',
      recordingArea: null,
      area: selectionSize ? panelArea : 'view',
    });
  }
}

/**
 * Runs after the opening frame is captured, so the recording starts exactly on
 * the paused frame. The normal toggle still refuses during Seed Designer, and a
 * B0 rule stays paused while the safety pause is enabled rather than flashing.
 */
function playFromCurrentFrame(instrumentMode: InstrumentMode) {
  const safetyPauses = useUiStore.getState().isB0SafetyPauseEnabled;

  if (instrumentMode === '3d') {
    const state = useVolumeInstrumentStore.getState();
    if (
      state.isPlaying
      || (safetyPauses && hasFlashingZeroNeighborBirth(
        state,
        getVolumeMaxNeighborCount(state.neighborhoodId),
      ))
    ) return;
    state.togglePlaying();
    return;
  }

  const state = useInstrumentStore.getState();
  if (state.isPlaying || (safetyPauses && hasSplitFlashingZeroNeighborBirth(state))) return;
  state.togglePlaying();
}

function getRecordingSource(session: CanvasRecording) {
  return source?.canvas === session.canvas ? source : null;
}

/** Hidden tabs stop animation frames, so pause rather than record a frozen gap. */
function watchPageVisibility(session: CanvasRecording) {
  const handleVisibilityChange = () => {
    if (recording?.session !== session || useCanvasExportStore.getState().recordingStatus === 'saving') {
      return;
    }

    if (document.hidden) {
      session.pause();
      useCanvasExportStore.setState({ recordingStatus: 'paused' });
    } else {
      session.resume();
      if (recording.area === 'view') getRecordingSource(session)?.setRecordingPresentation(true);
      useCanvasExportStore.setState({ recordingStatus: 'recording' });
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
}

/** Gives the compositor time to hand a re-presented frame to the capture track. */
function waitForPresentedFrame() {
  return new Promise<void>((resolve) => {
    const timeout = window.setTimeout(resolve, FINAL_FRAME_TIMEOUT_MS);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.clearTimeout(timeout);
      resolve();
    }));
  });
}

function syncSupportedVideoFormats() {
  const supportedVideoFormats = getSupportedVideoRecordingFormats();
  const { videoFormat } = useCanvasExportStore.getState();
  useCanvasExportStore.setState({
    supportedVideoFormats,
    videoFormat: supportedVideoFormats.includes(videoFormat)
      ? videoFormat
      : supportedVideoFormats[0] ?? videoFormat,
  });
}

function createExportFilename(
  instrumentMode: InstrumentMode,
  extension: string,
  suffix = '',
  date = new Date(),
) {
  const pad = (value: number) => String(value).padStart(2, '0');
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
  const milliseconds = String(date.getMilliseconds()).padStart(3, '0');
  return `automata-${instrumentMode}${suffix}-${day}_${time}-${milliseconds}.${extension}`;
}
