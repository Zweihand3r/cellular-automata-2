import type { PatternId } from '../constants/patterns/patternDefinitions';
import { loadDecodedPattern } from '../simulation/patterns/patternCatalog';
import { notifyError } from './useNotificationStore';

export type PatternPayloadTarget = 'brush' | 'seed';

const loadVersions: Record<PatternPayloadTarget, number> = {
  brush: 0,
  seed: 0,
};

export async function prepareLatestPatternPayload(
  target: PatternPayloadTarget,
  patternId: PatternId,
) {
  const loadVersion = ++loadVersions[target];

  try {
    await loadDecodedPattern(patternId);
    return loadVersion === loadVersions[target];
  } catch (error) {
    if (loadVersion === loadVersions[target]) {
      notifyError(
        error instanceof Error
          ? error.message
          : 'Could not load the selected pattern.',
      );
    }

    return false;
  }
}

export function cancelPendingPatternPayload(target: PatternPayloadTarget) {
  loadVersions[target] += 1;
}

export function getPatternPayloadVersion(target: PatternPayloadTarget) {
  return loadVersions[target];
}
