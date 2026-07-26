import { MAX_LINEAGES } from '../../constants/lineages';
import { clampInteger } from '../../utilities/numberUtils';
import type { LineageEncoding } from '../lineageEncoding';
import type {
  ImageSeedInterpretation,
  SeedModeId,
  SeedSource,
} from './seedTypes';

export function normalizeSeedLineageIds(lineageIds: readonly number[]) {
  const safeLineageIds = Array.from(
    new Set(
      lineageIds.map((lineageId) =>
        clampInteger(lineageId, 0, MAX_LINEAGES - 1)),
    ),
  );

  return safeLineageIds.length > 0 ? safeLineageIds : [0];
}

export function getImageSeedLineageEncoding(
  interpretation: ImageSeedInterpretation,
): LineageEncoding {
  return interpretation === 'hue' ? 'hue-saturation' : 'indexed';
}

export function resolveConfiguredSeedLineageEncoding({
  imageAvailable,
  imageInterpretation,
  modeId,
}: {
  imageAvailable: boolean;
  imageInterpretation: ImageSeedInterpretation;
  modeId: SeedModeId;
}): LineageEncoding | null {
  if (modeId !== 'image') {
    return 'indexed';
  }

  return imageAvailable
    ? getImageSeedLineageEncoding(imageInterpretation)
    : null;
}

export function getSeedSourceLineageEncoding(
  source: SeedSource,
): LineageEncoding {
  return source.type === 'image'
    ? getImageSeedLineageEncoding(source.settings.interpretation)
    : 'indexed';
}
