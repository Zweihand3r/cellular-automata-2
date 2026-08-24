import { MAX_PHASE_LENGTH_STEPS } from '../../../../constants/visualPresets';
import { clamp } from '../../../../utilities/numberUtils';

export const PHASE_LENGTH_SLIDER_MAX = 1000;

export function phaseLengthToSliderValue(length: number) {
  const safeLength = clamp(length, 1, MAX_PHASE_LENGTH_STEPS);

  return Math.round(
    Math.log(safeLength) /
      Math.log(MAX_PHASE_LENGTH_STEPS) *
      PHASE_LENGTH_SLIDER_MAX,
  );
}

export function sliderValueToPhaseLength(value: number) {
  const progress = clamp(value, 0, PHASE_LENGTH_SLIDER_MAX) /
    PHASE_LENGTH_SLIDER_MAX;

  return Math.round(
    Math.exp(progress * Math.log(MAX_PHASE_LENGTH_STEPS)),
  );
}
