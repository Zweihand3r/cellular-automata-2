export type LineageEncoding = 'indexed' | 'hue-saturation';
export type LineageMode = 'disabled' | LineageEncoding;
export type LineageRuleStrategy = 'none' | 'inheritance';
export type LineageDisplayStrategy = 'none' | LineageEncoding;
export type LineageMutation =
  | { type: 'remove-indexed'; lineageId: number }
  | { type: 'reset-to-indexed' };

// Byte 0 is neutral. Bytes 1-240 encode 24 hues at 10 non-zero
// saturation levels; the remaining byte values are intentionally unused.
export const HUE_SATURATION_NEUTRAL_LINEAGE_BYTE = 0;
export const HUE_SATURATION_HUE_BAND_COUNT = 24;
export const HUE_SATURATION_SATURATION_LEVEL_COUNT = 10;
export const HUE_SATURATION_MAX_LINEAGE_BYTE =
  HUE_SATURATION_HUE_BAND_COUNT *
  HUE_SATURATION_SATURATION_LEVEL_COUNT;

export function resolveLineageRuleStrategy({
  indexedLineageCount,
  lineageEncoding,
}: {
  indexedLineageCount: number;
  lineageEncoding: LineageEncoding;
}): LineageRuleStrategy {
  return lineageEncoding === 'hue-saturation' || indexedLineageCount > 1
    ? 'inheritance'
    : 'none';
}

export function resolveLineageDisplayStrategy({
  indexedLineageColorsEnabled,
  lineageEncoding,
}: {
  indexedLineageColorsEnabled: boolean;
  lineageEncoding: LineageEncoding;
}): LineageDisplayStrategy {
  if (lineageEncoding === 'hue-saturation') {
    return lineageEncoding;
  }

  return indexedLineageColorsEnabled ? 'indexed' : 'none';
}
