import {
  DEFAULT_IMAGE_EXPORT_FORMAT,
  DEFAULT_IMAGE_EXPORT_QUALITY,
  IMAGE_EXPORT_FORMAT_OPTIONS,
  IMAGE_EXPORT_FORMATS,
  MAX_IMAGE_EXPORT_QUALITY,
  MIN_IMAGE_EXPORT_QUALITY,
  type ImageExportFormat,
  type ImageExportSettings,
} from '../../constants/imageExport';
import { clampInteger } from '../../utilities/numberUtils';

export type CanvasPixelSize = {
  width: number;
  height: number;
};

export type CanvasImageCapture = CanvasPixelSize & {
  blob: Blob;
};

/** Call immediately after presentation while the WebGL drawing buffer is valid. */
export function captureCanvasImage(
  canvas: HTMLCanvasElement,
  { format, quality }: ImageExportSettings,
): Promise<CanvasImageCapture> {
  const { width, height } = canvas;
  const { label, mimeType } = IMAGE_EXPORT_FORMATS[format];
  const encoderQuality = format === 'png'
    ? undefined
    : clampImageExportQuality(quality) / 100;

  return new Promise((resolve, reject) => {
    if (width <= 0 || height <= 0) {
      reject(new Error('The canvas is not ready for image export.'));
      return;
    }

    // toBlob snapshots the bitmap now; later renders cannot change the encoded image.
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error(`Could not encode the canvas as ${label}. Please try again.`));
      } else if (blob.type !== mimeType) {
        // Unsupported formats silently fall back to PNG in the canvas API.
        reject(new Error(`This browser cannot export ${label}. Choose another image format.`));
      } else {
        resolve({ blob, width, height });
      }
    }, mimeType, encoderQuality);
  });
}

export function clampImageExportQuality(quality: number) {
  return clampInteger(
    Number.isFinite(quality) ? quality : DEFAULT_IMAGE_EXPORT_QUALITY,
    MIN_IMAGE_EXPORT_QUALITY,
    MAX_IMAGE_EXPORT_QUALITY,
  );
}

let supportedFormats: Promise<readonly ImageExportFormat[]> | null = null;

/** Probe a disposable pixel once; image decoding support does not imply encoding support. */
export function getSupportedImageExportFormats() {
  supportedFormats ??= detectSupportedFormats().catch(() => [DEFAULT_IMAGE_EXPORT_FORMAT]);
  return supportedFormats;
}

async function detectSupportedFormats(): Promise<readonly ImageExportFormat[]> {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const results = await Promise.all(IMAGE_EXPORT_FORMAT_OPTIONS.map(async ({ value }) => {
    if (value === 'png') return value;
    try {
      await captureCanvasImage(canvas, { format: value, quality: DEFAULT_IMAGE_EXPORT_QUALITY });
      return value;
    } catch {
      return null;
    }
  }));
  return results.filter((format): format is ImageExportFormat => format !== null);
}
