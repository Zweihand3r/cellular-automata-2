export type ImageExportFormat = 'png' | 'jpeg' | 'webp';
export type ImageExportArea = 'view' | 'selection';

export type ImageExportSettings = {
  format: ImageExportFormat;
  quality: number;
};

export const IMAGE_EXPORT_FORMATS = {
  png: { label: 'PNG', mimeType: 'image/png', extension: 'png' },
  jpeg: { label: 'JPEG', mimeType: 'image/jpeg', extension: 'jpg' },
  webp: { label: 'WebP', mimeType: 'image/webp', extension: 'webp' },
} as const satisfies Record<ImageExportFormat, {
  label: string;
  mimeType: string;
  extension: string;
}>;

export const IMAGE_EXPORT_FORMAT_OPTIONS = Object.entries(IMAGE_EXPORT_FORMATS).map(
  ([value, { label }]) => ({ value: value as ImageExportFormat, label }),
);

export const DEFAULT_IMAGE_EXPORT_FORMAT: ImageExportFormat = 'png';
export const DEFAULT_IMAGE_EXPORT_QUALITY = 95;
export const MIN_IMAGE_EXPORT_QUALITY = 1;
export const MAX_IMAGE_EXPORT_QUALITY = 100;
export const MAX_SELECTION_IMAGE_PIXELS = 16_777_216;
/** Whole pixels per cell for Selection image and GIF output. */
export const MAX_SELECTION_PIXELS_PER_CELL = 32;
