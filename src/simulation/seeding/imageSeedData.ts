import { CELL_STATE_ALIVE_BYTE } from '../cellState';
import type { GridMetrics } from '../engine/engineTypes';
import { encodeImageHueSaturationLineageByte } from './imageHueSaturationEncoding';
import { normalizeSeedLineageIds } from './seedLineages';
import { packSeedPhase } from './seedPhase';
import type {
  ImageSeedAsset,
  ImageSeedSettings,
} from './seedTypes';

export const DEFAULT_IMAGE_SEED_SETTINGS: ImageSeedSettings = {
  fit: 'contain',
  interpretation: 'binary',
  maskSource: 'luminance',
  threshold: 0.5,
  inverted: false,
};

export type ImageSeedDataOptions = {
  ageStep: number;
  asset: ImageSeedAsset;
  gridMetrics: GridMetrics;
  lineageIds: readonly number[];
  settings: ImageSeedSettings;
};

export function createImageSeedData({
  ageStep,
  asset,
  gridMetrics,
  lineageIds,
  settings,
}: ImageSeedDataOptions) {
  const { columns: width, rows: height } = gridMetrics;
  const pixels = rasterizeImageSeedAsset(asset, width, height, settings.fit);
  const seedData = new Uint8Array(width * height * 4);
  const safeLineageIds = normalizeSeedLineageIds(lineageIds);

  for (let y = 0; y < height; y += 1) {
    const sourceY = height - 1 - y;

    for (let x = 0; x < width; x += 1) {
      const sourceIndex = (sourceY * width + x) * 4;
      const alpha = pixels[sourceIndex + 3] / 255;
      const luminance = (
        pixels[sourceIndex] * 0.299 +
        pixels[sourceIndex + 1] * 0.587 +
        pixels[sourceIndex + 2] * 0.114
      ) / 255;
      const compositedLuminance = luminance * alpha;
      const maskValue = settings.maskSource === 'alpha'
        ? alpha
        : compositedLuminance;
      const matchesMask = maskValue >= settings.threshold;
      const alive = settings.inverted ? !matchesMask : matchesMask;

      if (!alive) {
        continue;
      }

      const targetIndex = (y * width + x) * 4;
      const phase = imageSeedUsesAge(settings.interpretation)
        ? ageStep + (1 - ageStep) * compositedLuminance
        : ageStep;
      const [highByte, lowByte] = packSeedPhase(phase);
      const lineageByte = settings.interpretation === 'hue'
        ? encodeImageHueSaturationLineageByte(
            pixels[sourceIndex],
            pixels[sourceIndex + 1],
            pixels[sourceIndex + 2],
          )
        : selectIndexedLineageByte(x, width, safeLineageIds);

      seedData[targetIndex] = CELL_STATE_ALIVE_BYTE;
      seedData[targetIndex + 1] = highByte;
      seedData[targetIndex + 2] = lowByte;
      seedData[targetIndex + 3] = lineageByte;
    }
  }

  return seedData;
}

export function imageSeedUsesAge(
  interpretation: ImageSeedSettings['interpretation'],
) {
  return interpretation !== 'binary';
}

function selectIndexedLineageByte(
  x: number,
  width: number,
  lineageIds: readonly number[],
) {
  const lineageProgress = width <= 1 ? 0 : x / width;
  const lineageSlot = Math.min(
    lineageIds.length - 1,
    Math.floor(lineageProgress * lineageIds.length),
  );

  return lineageIds[lineageSlot];
}

function rasterizeImageSeedAsset(
  asset: ImageSeedAsset,
  width: number,
  height: number,
  fit: ImageSeedSettings['fit'],
) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d', {
    willReadFrequently: true,
  });

  if (!context) {
    throw new Error('Unable to create an image seed canvas.');
  }

  context.clearRect(0, 0, width, height);
  context.imageSmoothingEnabled = true;
  const destination = resolveImageDestination(
    asset.width,
    asset.height,
    width,
    height,
    fit,
  );
  context.drawImage(
    asset.bitmap,
    destination.x,
    destination.y,
    destination.width,
    destination.height,
  );

  return context.getImageData(0, 0, width, height).data;
}

function resolveImageDestination(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  fit: ImageSeedSettings['fit'],
) {
  if (fit === 'stretch') {
    return {
      x: 0,
      y: 0,
      width: targetWidth,
      height: targetHeight,
    };
  }

  const scale = fit === 'cover'
    ? Math.max(targetWidth / sourceWidth, targetHeight / sourceHeight)
    : Math.min(targetWidth / sourceWidth, targetHeight / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;

  return {
    x: (targetWidth - width) * 0.5,
    y: (targetHeight - height) * 0.5,
    width,
    height,
  };
}
