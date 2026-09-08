import { useCallback, useEffect, useSyncExternalStore } from 'react';
import type {
  PatternDefinition,
  PatternId,
} from '../../../../constants/patterns/patternDefinitions';
import {
  getLoadedDecodedPatternOrNull,
  getPatternLoadError,
  loadDecodedPattern,
  subscribeToPatternLoads,
} from '../../../../simulation/patterns/patternCatalog';

export function useDecodedPattern(
  pattern: PatternDefinition | PatternId,
  enabled = true,
) {
  const decoded = useSyncExternalStore(
    subscribeToPatternLoads,
    () => getLoadedDecodedPatternOrNull(pattern),
    () => null,
  );
  const error = useSyncExternalStore(
    subscribeToPatternLoads,
    () => getPatternLoadError(pattern),
    () => null,
  );

  useEffect(() => {
    if (enabled && !decoded && !error) {
      void loadDecodedPattern(pattern).catch(() => undefined);
    }
  }, [decoded, enabled, error, pattern]);

  const retry = useCallback(() => {
    void loadDecodedPattern(pattern).catch(() => undefined);
  }, [pattern]);

  return {
    decoded,
    error,
    loading: enabled && !decoded && !error,
    retry,
  };
}
