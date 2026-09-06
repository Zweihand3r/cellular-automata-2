import {
  INITIAL_VISUAL_PROFILES,
  type VisualProfile,
} from '../constants/initialVisualProfiles';
import type { AgeGradientStop } from '../constants/visualPresets';
import { choose } from '../utilities/randomUtils';

const initialSessionVisualProfile = choose(INITIAL_VISUAL_PROFILES);

type InitialSessionVisualProfile = Omit<
  VisualProfile,
  'ageGradientStops' | 'refractoryGradientStops' | 'trailGradientStops'
> & {
  ageGradientStops: AgeGradientStop[];
  refractoryGradientStops: AgeGradientStop[];
  trailGradientStops: AgeGradientStop[];
};

export function getInitialSessionVisualProfile(): InitialSessionVisualProfile {
  return {
    ...initialSessionVisualProfile,
    ageGradientStops: initialSessionVisualProfile.ageGradientStops.map(
      (stop) => ({ ...stop }),
    ),
    refractoryGradientStops:
      initialSessionVisualProfile.refractoryGradientStops.map(
        (stop) => ({ ...stop }),
      ),
    trailGradientStops: initialSessionVisualProfile.trailGradientStops.map(
      (stop) => ({ ...stop }),
    ),
  };
}

export function getInitialSessionVisualStrategy() {
  return initialSessionVisualProfile.strategy;
}
