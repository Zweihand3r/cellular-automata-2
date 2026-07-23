import { hasMultipleLineages } from '../../constants/lineages';
import type { InstrumentState } from './instrumentTypes';

export function selectHasMultipleLineages(
  state: Pick<InstrumentState, 'lineages'>,
) {
  return hasMultipleLineages(state.lineages);
}

export function selectLineageColorsActive(
  state: Pick<InstrumentState, 'lineages' | 'lineageColorEnabled'>,
) {
  return selectHasMultipleLineages(state) && state.lineageColorEnabled;
}
