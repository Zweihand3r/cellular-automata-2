import type { TrailOnset } from '../../constants/visualLayers';
import { getRefractoryStateCount } from '../rules/ruleStateCount';
import { getRefractoryTrailPhase } from '../cellPhase';
import { clampInteger } from '../../utilities/numberUtils';
import type { BrushStampMode, BrushStampPayload } from './brushTypes';

export type BrushStampSettings = {
  ageStep: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
  trailStep: number;
  mode: BrushStampMode;
  refractoryState: number;
};

export function createBrushStampPayload({
  ageLength,
  trailLength,
  settings,
  stateCount,
}: {
  ageLength: number;
  trailLength: number;
  settings: BrushStampSettings;
  stateCount: number;
}): BrushStampPayload | null {
  const safeAgeLength = Math.max(1, Math.floor(ageLength));
  const safeTrailLength = Math.max(1, Math.floor(trailLength));

  if (settings.mode === 'alive') {
    return {
      mode: settings.mode,
      phase: clampInteger(settings.ageStep, 0, safeAgeLength) / safeAgeLength,
    };
  }

  if (settings.mode === 'trail') {
    return {
      mode: settings.mode,
      phase: clampInteger(settings.trailStep, 0, safeTrailLength) / safeTrailLength,
    };
  }

  const refractoryStateCount = getRefractoryStateCount(stateCount);

  if (refractoryStateCount <= 0) {
    return null;
  }

  const refractoryState = clampInteger(
    settings.refractoryState,
    1,
    refractoryStateCount,
  );
  const phase = getRefractoryTrailPhase({
    stateCount,
    refractoryState,
    trailLength: safeTrailLength,
    trailLoop: settings.trailLoop,
    trailOnset: settings.trailOnset,
  });

  return {
    mode: settings.mode,
    phase,
    refractoryState,
  };
}
