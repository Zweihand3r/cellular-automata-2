import {
  STARTUP_VISUAL_PROFILES,
  type StartupVisualProfile,
} from '../constants/startupVisualProfiles';
import type { AgeGradientStop } from '../constants/visualPresets';
import { choose } from '../utilities/randomUtils';

const startupSessionVisualProfile = choose(STARTUP_VISUAL_PROFILES);

type StartupSessionVisualProfile = Omit<
  StartupVisualProfile,
  'ageGradientStops' | 'refractoryGradientStops' | 'trailGradientStops'
> & {
  ageGradientStops: AgeGradientStop[];
  refractoryGradientStops: AgeGradientStop[];
  trailGradientStops: AgeGradientStop[];
};

export function getStartupSessionVisualProfile(): StartupSessionVisualProfile {
  return {
    ...startupSessionVisualProfile,
    ageGradientStops: startupSessionVisualProfile.ageGradientStops.map(
      (stop) => ({ ...stop }),
    ),
    refractoryGradientStops:
      startupSessionVisualProfile.refractoryGradientStops.map(
        (stop) => ({ ...stop }),
      ),
    trailGradientStops: startupSessionVisualProfile.trailGradientStops.map(
      (stop) => ({ ...stop }),
    ),
  };
}

export function getStartupSessionVisualStrategy() {
  return startupSessionVisualProfile.strategy;
}
