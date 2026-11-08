import { SCENE_CLAY_COLOR } from '../../../../constants/scene';
import type { VolumeEngineSettings } from '../volumeEngineTypes';

const SEED_PREVIEW_BACKDROP = '#000000';

/**
 * The canvas clear color: black for the diagnostic Seed Designer preview, Clay's color while
 * Clay is on, otherwise Background. The ground fades into it, so both must use this.
 */
export function resolveVolumeBackdrop(settings: VolumeEngineSettings) {
  if (settings.seedDesignerPreviewActive) return SEED_PREVIEW_BACKDROP;
  return settings.clayEnabled ? SCENE_CLAY_COLOR : settings.backgroundColor;
}
