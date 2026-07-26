import { hasMultipleLineages } from '../../constants/lineages';
import type { InstrumentState } from './instrumentTypes';

export function selectHasMultipleLineages(
  state: Pick<InstrumentState, 'lineages'>,
) {
  return hasMultipleLineages(state.lineages);
}

export function selectLineageColorsActive(
  state: Pick<
    InstrumentState,
    'lineageEncoding' | 'lineages' | 'lineageColorEnabled'
  >,
) {
  return state.lineageEncoding === 'indexed' &&
    selectHasMultipleLineages(state) &&
    state.lineageColorEnabled;
}

export function selectLineageControlsAvailable(
  state: Pick<InstrumentState, 'lineageEncoding' | 'lineages'>,
) {
  return state.lineageEncoding === 'indexed' &&
    selectHasMultipleLineages(state);
}

export function selectIndexedLineageEncodingActive(
  state: Pick<InstrumentState, 'lineageEncoding'>,
) {
  return state.lineageEncoding === 'indexed';
}
