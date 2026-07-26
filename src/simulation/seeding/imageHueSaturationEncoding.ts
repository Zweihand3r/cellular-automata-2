import { rgbToHsv } from '../../utilities/colorUtils';
import {
  HUE_SATURATION_HUE_BAND_COUNT,
  HUE_SATURATION_NEUTRAL_LINEAGE_BYTE,
  HUE_SATURATION_SATURATION_LEVEL_COUNT,
} from '../lineageEncoding';

export function encodeImageHueSaturationLineageByte(
  red: number,
  green: number,
  blue: number,
) {
  const { hue, saturation } = rgbToHsv({ red, green, blue });
  const saturationLevel = Math.round(
    saturation / (100 / HUE_SATURATION_SATURATION_LEVEL_COUNT),
  );

  if (saturationLevel === 0) {
    return HUE_SATURATION_NEUTRAL_LINEAGE_BYTE;
  }

  const hueBand = Math.round(
    (hue / 360) * HUE_SATURATION_HUE_BAND_COUNT,
  ) % HUE_SATURATION_HUE_BAND_COUNT;

  return (
    1 +
    (saturationLevel - 1) * HUE_SATURATION_HUE_BAND_COUNT +
    hueBand
  );
}
