import { create } from 'zustand';
import type { InstrumentMode } from '../constants/instrumentModes';
import {
  DEFAULT_IMAGE_EXPORT_FORMAT,
  DEFAULT_IMAGE_EXPORT_QUALITY,
  IMAGE_EXPORT_FORMATS,
  type ImageExportArea,
  type ImageExportFormat,
  type ImageExportSettings,
} from '../constants/imageExport';
import {
  clampImageExportQuality,
  getSupportedImageExportFormats,
  type CanvasPixelSize,
  type CanvasImageCapture,
} from '../simulation/export/canvasImage';
import type { GridRect } from '../simulation/selection/gridSelection';
import { downloadBlob } from '../utilities/downloadUtils';
import { useGridSelectionStore } from './useGridSelectionStore';
import { notify, notifyError } from './useNotificationStore';

type CanvasExportSource = {
  canvas: HTMLCanvasElement;
  instrumentMode: InstrumentMode;
  captureImage: (settings: ImageExportSettings, selection?: GridRect) => Promise<CanvasImageCapture>;
  getSelectionSize?: (bounds: GridRect) => CanvasPixelSize | null;
};

type SaveImageOptions = { area?: ImageExportArea; format?: ImageExportFormat };

type CanvasExportState = {
  size: CanvasPixelSize | null;
  selectionSize: CanvasPixelSize | null;
  instrumentMode: InstrumentMode | null;
  isExporting: boolean;
  area: ImageExportArea;
  format: ImageExportFormat;
  quality: number;
  supportedFormats: readonly ImageExportFormat[];
  setArea: (area: ImageExportArea) => void;
  setFormat: (format: ImageExportFormat) => void;
  setQuality: (quality: number) => void;
  saveImage: (options?: SaveImageOptions) => Promise<void>;
  saveSelectionPng: () => Promise<void>;
};

let source: CanvasExportSource | null = null;

export const useCanvasExportStore = create<CanvasExportState>((set, get) => ({
  size: null,
  selectionSize: null,
  instrumentMode: null,
  isExporting: false,
  area: 'view',
  format: DEFAULT_IMAGE_EXPORT_FORMAT,
  quality: DEFAULT_IMAGE_EXPORT_QUALITY,
  supportedFormats: [DEFAULT_IMAGE_EXPORT_FORMAT],
  setArea: (area) => {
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

    set({ isExporting: true });
    const { label } = IMAGE_EXPORT_FORMATS[format];
    const filename = createImageFilename(capturedSource.instrumentMode, format, area);

    try {
      const { blob, width, height } = await capturedSource.captureImage(
        { format, quality }, bounds ? { ...bounds } : undefined,
      );
      downloadBlob(blob, filename);
      notify(`${label} download started · ${width} × ${height} px`);
    } catch (error) {
      notifyError(error instanceof Error ? error.message : `Could not export the ${label} image.`);
    } finally {
      set({ isExporting: false });
    }
  },
}));

/** Engine hooks own registration; the store never owns or disposes an engine. */
export function registerCanvasExportSource(next: CanvasExportSource) {
  source = next;
  useCanvasExportStore.setState({ instrumentMode: next.instrumentMode, size: null, selectionSize: null, area: 'view' });
  const unsubscribeSelection = useGridSelectionStore.subscribe((state, previous) => {
    if (state.bounds !== previous.bounds) updateCanvasExportSize(next.canvas);
  });
  void getSupportedImageExportFormats().then((supportedFormats) => {
    useCanvasExportStore.setState({ supportedFormats });
  });

  return () => {
    unsubscribeSelection();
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

  if (previous?.width !== size?.width || previous?.height !== size?.height
    || previousSelection?.width !== selectionSize?.width || previousSelection?.height !== selectionSize?.height) {
    useCanvasExportStore.setState({ size, selectionSize, area: selectionSize ? state.area : 'view' });
  }
}

function createImageFilename(instrumentMode: InstrumentMode, format: ImageExportFormat, area: ImageExportArea) {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
  const milliseconds = String(date.getMilliseconds()).padStart(3, '0');
  return `automata-${instrumentMode}${area === 'selection' ? '-selection' : ''}-${day}_${time}-${milliseconds}.${IMAGE_EXPORT_FORMATS[format].extension}`;
}
