import { hasMultipleLineages } from '../../constants/lineages';
import type { LineageMode } from '../../simulation/lineageEncoding';
import { getMaximumActiveRuleStateCount } from '../../simulation/rules/ruleSplit';
import type { InstrumentState } from './instrumentTypes';
import { resolveRegionBVisualLayers } from '../../constants/visualLayers';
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

// With regions on, Region B's own layers can show colours Region A hides.
export function selectNoCellColorsVisible(
  state: Pick<
    InstrumentState,
    | 'monoColorEnabled'
    | 'regionBComposition'
    | 'rule'
    | 'ruleSplit'
    | 'visualLayers'
  >,
) {
  const stateCount = selectMaximumActiveRuleStateCount(state);
  const isVisible = (visualLayers: InstrumentState['visualLayers']) =>
    areAnyCellColorsVisible({
      monoColorEnabled: state.monoColorEnabled,
      stateCount,
      visualLayers,
    });

  return !isVisible(state.visualLayers)
    && !(state.ruleSplit.enabled && isVisible(selectRegionBVisualLayers(state)));
}

export function selectMaximumActiveRuleStateCount(
  state: Pick<InstrumentState, 'rule' | 'ruleSplit'>,
) {
  return getMaximumActiveRuleStateCount(
    state.rule.stateCount,
    state.ruleSplit,
  );
}

export function selectLivingCellColorsVisible(
  state: Pick<InstrumentState, 'monoColorEnabled' | 'visualLayers'>,
) {
  return areLivingCellColorsVisible({
    ageLayerEnabled: state.visualLayers.age,
    monoColorEnabled: state.monoColorEnabled,
  });
}

export function selectRegionBVisualLayers(
  state: Pick<InstrumentState, 'regionBComposition' | 'visualLayers'>,
) {
  return resolveRegionBVisualLayers(
    state.visualLayers,
    state.regionBComposition,
  );
}

/** Plain planets have no raised surface, so only form and planet controls apply. */
export function selectScenePlain(
  state: Pick<InstrumentState, 'sceneForm' | 'planetPlain'>,
) {
  return state.sceneForm === 'planet' && state.planetPlain;
}
