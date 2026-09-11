import { hasMultipleLineages } from '../../constants/lineages';
import type { LineageMode } from '../../simulation/lineageEncoding';
import type { InstrumentState } from './instrumentTypes';
import {
  areAnyCellColorsVisible,
  areLivingCellColorsVisible,
} from '../../visual/livingCellColors';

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

export function selectLineageMode(
  state: Pick<InstrumentState, 'lineageEncoding' | 'lineages'>,
): LineageMode {
  if (state.lineageEncoding === 'hue-saturation') {
    return state.lineageEncoding;
  }

  return selectHasMultipleLineages(state) ? 'indexed' : 'disabled';
}

export function selectLineagesEnabled(
  state: Pick<InstrumentState, 'lineageEncoding' | 'lineages'>,
) {
  return selectLineageMode(state) !== 'disabled';
}

export function selectIndexedLineageControlsAvailable(
  state: Pick<InstrumentState, 'lineageEncoding' | 'lineages'>,
) {
  return selectLineageMode(state) === 'indexed';
}

export function selectNoCellColorsVisible(
  state: Pick<InstrumentState, 'monoColorEnabled' | 'rule' | 'visualLayers'>,
) {
  return !areAnyCellColorsVisible({
    monoColorEnabled: state.monoColorEnabled,
    stateCount: state.rule.stateCount,
    visualLayers: state.visualLayers,
  });
}

export function selectLivingCellColorsVisible(
  state: Pick<InstrumentState, 'monoColorEnabled' | 'visualLayers'>,
) {
  return areLivingCellColorsVisible({
    ageLayerEnabled: state.visualLayers.age,
    monoColorEnabled: state.monoColorEnabled,
  });
}
