import { areVisualLayersEqual } from '../../constants/visualLayers';
import type {
  EngineRuleSplitSettings,
  EngineVisualSettings,
} from './engineTypes';
import {
  getRuleSplitSelectorShaderKind,
  type RuleSplitSelectorShaderKind,
} from '../shaders/ruleSplitSelector';

export type RegionalRuleStateCountSelectorKind =
  | 'none'
  | RuleSplitSelectorShaderKind;

export function usesRegionalRuleStateCount(
  primaryStateCount: number,
  settings: EngineRuleSplitSettings,
) {
  return settings.enabled
    && settings.secondaryRuleMasks.stateCount !== primaryStateCount;
}

export function getRegionalRuleStateCountSelectorKind(
  primaryStateCount: number,
  settings: EngineRuleSplitSettings,
): RegionalRuleStateCountSelectorKind {
  return usesRegionalRuleStateCount(primaryStateCount, settings)
    ? getRuleSplitSelectorShaderKind(settings.selector)
    : 'none';
}

// Display and surface heights also read each cell's region when Region B
// shows different layers, even with equal state counts.
export function getRegionalPresentationSelectorKind(
  primaryStateCount: number,
  settings: EngineRuleSplitSettings,
  visual: Pick<EngineVisualSettings, 'regionBVisualLayers' | 'visualLayers'>,
): RegionalRuleStateCountSelectorKind {
  const regional = settings.enabled && (
    settings.secondaryRuleMasks.stateCount !== primaryStateCount
    || !areVisualLayersEqual(visual.visualLayers, visual.regionBVisualLayers)
  );

  return regional
    ? getRuleSplitSelectorShaderKind(settings.selector)
    : 'none';
}
