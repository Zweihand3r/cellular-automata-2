import type { CapturedPatternRule } from '../../constants/patterns/patternDefinitions';
import type { GridRect, GridStateRegion } from './gridSelection';

export type SelectionPatternCapture = {
  region: GridStateRegion;
  rule: CapturedPatternRule;
  splitEnabled: boolean;
};
type CaptureProvider = (bounds: GridRect) => Promise<SelectionPatternCapture>;
let provider: CaptureProvider | null = null;

export function registerSelectionCaptureProvider(next: CaptureProvider) {
  provider = next;
  return () => { if (provider === next) provider = null; };
}

export function captureSelectionPattern(bounds: GridRect) {
  if (!provider) return Promise.reject(new Error('The flat grid is not ready for selection capture.'));
  return provider({ ...bounds });
}
