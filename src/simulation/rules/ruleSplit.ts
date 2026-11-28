import type { RulePresetSource } from './ruleCatalog';
import type { RuleNeighborCount } from './ruleTypes';
import type { StandardRuleNeighborhoodId } from './ruleNeighborhood';
import { normalizeRuleStateCount } from './ruleStateCount';
import { clamp } from '../../utilities/numberUtils';

export const RULE_SPLIT_LINE_ANGLE_MIN = 0;
export const RULE_SPLIT_LINE_ANGLE_MAX = 180;
export const RULE_SPLIT_LINE_POSITION_MIN = -1;
export const RULE_SPLIT_LINE_POSITION_MAX = 1;

export const RULE_SPLIT_LAYOUT_CENTER_MIN = 0;
export const RULE_SPLIT_LAYOUT_CENTER_MAX = 1;
export const RULE_SPLIT_LAYOUT_SIZE_MIN = 0.01;
export const RULE_SPLIT_LAYOUT_SIZE_MAX = 2;
export const RULE_SPLIT_PHASE_MIN = 0;
export const RULE_SPLIT_PHASE_MAX = 360;
export const RULE_SPLIT_THICKNESS_MIN = 0.01;
export const RULE_SPLIT_THICKNESS_MAX = 0.99;
export const RULE_SPLIT_WAVE_AMPLITUDE_MIN = 0;
export const RULE_SPLIT_WAVE_AMPLITUDE_MAX = 1;
export const RULE_SPLIT_WAVE_UNEVENNESS_MIN = 0;
export const RULE_SPLIT_WAVE_UNEVENNESS_MAX = 1;
export const RULE_SPLIT_SPOKE_COUNT_MIN = 1;
export const RULE_SPLIT_SPOKE_COUNT_MAX = 32;
export const RULE_SPLIT_SPIRAL_TWIST_MIN = -8;
export const RULE_SPLIT_SPIRAL_TWIST_MAX = 8;
export const RULE_SPLIT_ORGANIC_SEED_MIN = 0;
export const RULE_SPLIT_ORGANIC_SEED_MAX = 9999;
export const RULE_SPLIT_ORGANIC_SCALE_MIN = 0.02;
export const RULE_SPLIT_ORGANIC_SCALE_MAX = 1;
export const RULE_SPLIT_ORGANIC_DENSITY_MIN = 0.05;
export const RULE_SPLIT_ORGANIC_DENSITY_MAX = 0.95;
export const RULE_SPLIT_ORGANIC_DETAIL_MIN = 0;
export const RULE_SPLIT_ORGANIC_DETAIL_MAX = 1;
export const RULE_SPLIT_MARBLE_WARP_MIN = 0;
export const RULE_SPLIT_MARBLE_WARP_MAX = 1;
export const RULE_SPLIT_CRACK_THICKNESS_MIN = 0.01;
export const RULE_SPLIT_CRACK_THICKNESS_MAX = 0.5;
export const RULE_SPLIT_CRACK_IRREGULARITY_MIN = 0;
export const RULE_SPLIT_CRACK_IRREGULARITY_MAX = 1;

export const RULE_SPLIT_LAYOUTS = [
  'line',
  'band',
  'wave',
  'ellipse',
  'rectangle',
  'diamond',
  'rings',
  'bands',
  'spokes',
  'clustered-noise',
  'marble',
  'cracks',
] as const;

export type RuleSplitLayout = typeof RULE_SPLIT_LAYOUTS[number];

export const RULE_SPLIT_PATTERN_ASPECTS = ['fit', 'equal'] as const;

export type RuleSplitPatternAspect =
  typeof RULE_SPLIT_PATTERN_ASPECTS[number];

type RuleSplitSelectorBase = {
  inverted: boolean;
  kind: 'analytic';
  layout: RuleSplitLayout;
};

export type RuleSplitAnalyticLineSelector = RuleSplitSelectorBase & {
  angleDegrees: number;
  layout: 'line';
  position: number;
};

export type RuleSplitAnalyticBandSelector = RuleSplitSelectorBase & {
  angleDegrees: number;
  layout: 'band';
  position: number;
  width: number;
};

export type RuleSplitAnalyticWaveSelector = RuleSplitSelectorBase & {
  amplitude: number;
  angleDegrees: number;
  aspect: RuleSplitPatternAspect;
  layout: 'wave';
  phaseDegrees: number;
  position: number;
  // Mixes in two shorter sine harmonics, so the wave reads as an uneven
  // shoreline; 0 keeps the plain sine.
  unevenness: number;
  wavelength: number;
};

export type RuleSplitAnalyticAreaLayout =
  | 'ellipse'
  | 'rectangle'
  | 'diamond';

export type RuleSplitAnalyticAreaSelector = RuleSplitSelectorBase & {
  centerX: number;
  centerY: number;
  height: number;
  layout: RuleSplitAnalyticAreaLayout;
  width: number;
};

// How Rings measures distance from its centre: circles, squares, or
// diamonds. Straight repeats are the Bands layout.
export const RULE_SPLIT_RING_SHAPES = [
  'circle',
  'square',
  'diamond',
] as const;
export type RuleSplitRingShape = typeof RULE_SPLIT_RING_SHAPES[number];

export type RuleSplitAnalyticRingsSelector = RuleSplitSelectorBase & {
  aspect: RuleSplitPatternAspect;
  centerX: number;
  centerY: number;
  layout: 'rings';
  phaseDegrees: number;
  shape: RuleSplitRingShape;
  spacing: number;
  thickness: number;
};

// Parallel bands repeating out from a centre line through the centre point,
// at Line's angles (0 horizontal, 90 vertical).
export type RuleSplitAnalyticBandsSelector = RuleSplitSelectorBase & {
  angleDegrees: number;
  aspect: RuleSplitPatternAspect;
  centerX: number;
  centerY: number;
  layout: 'bands';
  phaseDegrees: number;
  spacing: number;
  thickness: number;
};

export type RuleSplitAnalyticSpokesSelector = RuleSplitSelectorBase & {
  aspect: RuleSplitPatternAspect;
  centerX: number;
  centerY: number;
  count: number;
  layout: 'spokes';
  rotationDegrees: number;
  thickness: number;
  twist: number;
};

type RuleSplitOrganicSelectorBase = RuleSplitSelectorBase & {
  aspect: RuleSplitPatternAspect;
  scale: number;
  seedValue: number;
};

type RuleSplitDensityOrganicSelectorBase = RuleSplitOrganicSelectorBase & {
  density: number;
};

export type RuleSplitAnalyticClusteredNoiseSelector =
  RuleSplitDensityOrganicSelectorBase & {
    detail: number;
    layout: 'clustered-noise';
  };

export type RuleSplitAnalyticMarbleSelector =
  RuleSplitDensityOrganicSelectorBase & {
    detail: number;
    layout: 'marble';
    warp: number;
  };

export type RuleSplitAnalyticCracksSelector =
  RuleSplitOrganicSelectorBase & {
    irregularity: number;
    layout: 'cracks';
    thickness: number;
  };

export type RuleSplitSelector =
  | RuleSplitAnalyticLineSelector
  | RuleSplitAnalyticBandSelector
  | RuleSplitAnalyticWaveSelector
  | RuleSplitAnalyticAreaSelector
  | RuleSplitAnalyticRingsSelector
  | RuleSplitAnalyticBandsSelector
  | RuleSplitAnalyticSpokesSelector
  | RuleSplitAnalyticClusteredNoiseSelector
  | RuleSplitAnalyticMarbleSelector
  | RuleSplitAnalyticCracksSelector;

export type RuleSplitTransition = {
  birth: RuleNeighborCount[];
  id: string;
  name: string;
  stateCount: number;
  survival: RuleNeighborCount[];
};

export type RuleSplitSettings = {
  enabled: boolean;
  selector: RuleSplitSelector;
  secondaryRule: RuleSplitTransition;
  secondaryRulePresetSource:
    | RulePresetSource<StandardRuleNeighborhoodId>
    | null;
};

export function createRuleSplitAnalyticLineSelector({
  angleDegrees,
  inverted = false,
  position,
}: {
  angleDegrees: number;
  inverted?: boolean;
  position: number;
}): RuleSplitAnalyticLineSelector {
  return {
    angleDegrees: normalizeLineAngle(angleDegrees),
    inverted,
    kind: 'analytic',
    layout: 'line',
    position: normalizeLinePosition(position),
  };
}

export function createRuleSplitAnalyticBandSelector({
  angleDegrees,
  inverted = false,
  position,
  width,
}: {
  angleDegrees: number;
  inverted?: boolean;
  position: number;
  width: number;
}): RuleSplitAnalyticBandSelector {
  return {
    angleDegrees: normalizeLineAngle(angleDegrees),
    inverted,
    kind: 'analytic',
    layout: 'band',
    position: normalizeLinePosition(position),
    width: normalizeLayoutSize(width),
  };
}

// Unevenness defaults to 0, the plain sine, which is also how snapshots
// saved before Unevenness load (state/snapshots/README.md).
export function createRuleSplitAnalyticWaveSelector({
  amplitude,
  angleDegrees,
  aspect,
  inverted = false,
  phaseDegrees,
  position,
  unevenness = 0,
  wavelength,
}: {
  amplitude: number;
  angleDegrees: number;
  aspect: RuleSplitPatternAspect;
  inverted?: boolean;
  phaseDegrees: number;
  position: number;
  unevenness?: number;
  wavelength: number;
}): RuleSplitAnalyticWaveSelector {
  return {
    amplitude: clamp(
      amplitude,
      RULE_SPLIT_WAVE_AMPLITUDE_MIN,
      RULE_SPLIT_WAVE_AMPLITUDE_MAX,
    ),
    angleDegrees: normalizeLineAngle(angleDegrees),
    aspect,
    inverted,
    kind: 'analytic',
    layout: 'wave',
    phaseDegrees: normalizePhaseDegrees(phaseDegrees),
    position: normalizeLinePosition(position),
    unevenness: clamp(
      unevenness,
      RULE_SPLIT_WAVE_UNEVENNESS_MIN,
      RULE_SPLIT_WAVE_UNEVENNESS_MAX,
    ),
    wavelength: normalizeLayoutSize(wavelength),
  };
}

export function createRuleSplitAnalyticAreaSelector({
  centerX,
  centerY,
  height,
  inverted = false,
  layout,
  width,
}: {
  centerX: number;
  centerY: number;
  height: number;
  inverted?: boolean;
  layout: RuleSplitAnalyticAreaLayout;
  width: number;
}): RuleSplitAnalyticAreaSelector {
  return {
    centerX: normalizeLayoutCenter(centerX),
    centerY: normalizeLayoutCenter(centerY),
    height: normalizeLayoutSize(height),
    inverted,
    kind: 'analytic',
    layout,
    width: normalizeLayoutSize(width),
  };
}

// Shape defaults to circles, which is also how snapshots saved before ring
// shapes load (state/snapshots/README.md).
export function createRuleSplitAnalyticRingsSelector({
  aspect,
  centerX,
  centerY,
  inverted = false,
  phaseDegrees,
  shape = 'circle',
  spacing,
  thickness,
}: {
  aspect: RuleSplitPatternAspect;
  centerX: number;
  centerY: number;
  inverted?: boolean;
  phaseDegrees: number;
  shape?: RuleSplitRingShape;
  spacing: number;
  thickness: number;
}): RuleSplitAnalyticRingsSelector {
  return {
    aspect,
    centerX: normalizeLayoutCenter(centerX),
    centerY: normalizeLayoutCenter(centerY),
    inverted,
    kind: 'analytic',
    layout: 'rings',
    phaseDegrees: normalizePhaseDegrees(phaseDegrees),
    shape: RULE_SPLIT_RING_SHAPES.includes(shape) ? shape : 'circle',
    spacing: normalizeLayoutSize(spacing),
    thickness: normalizeThickness(thickness),
  };
}

export function createRuleSplitAnalyticBandsSelector({
  angleDegrees,
  aspect,
  centerX,
  centerY,
  inverted = false,
  phaseDegrees,
  spacing,
  thickness,
}: {
  angleDegrees: number;
  aspect: RuleSplitPatternAspect;
  centerX: number;
  centerY: number;
  inverted?: boolean;
  phaseDegrees: number;
  spacing: number;
  thickness: number;
}): RuleSplitAnalyticBandsSelector {
  return {
    angleDegrees: normalizeLineAngle(angleDegrees),
    aspect,
    centerX: normalizeLayoutCenter(centerX),
    centerY: normalizeLayoutCenter(centerY),
    inverted,
    kind: 'analytic',
    layout: 'bands',
    phaseDegrees: normalizePhaseDegrees(phaseDegrees),
    spacing: normalizeLayoutSize(spacing),
    thickness: normalizeThickness(thickness),
  };
}

export function createRuleSplitAnalyticSpokesSelector({
  aspect,
  centerX,
  centerY,
  count,
  inverted = false,
  rotationDegrees,
  thickness,
  twist,
}: {
  aspect: RuleSplitPatternAspect;
  centerX: number;
  centerY: number;
  count: number;
  inverted?: boolean;
  rotationDegrees: number;
  thickness: number;
  twist: number;
}): RuleSplitAnalyticSpokesSelector {
  return {
    aspect,
    centerX: normalizeLayoutCenter(centerX),
    centerY: normalizeLayoutCenter(centerY),
    count: normalizeWholeNumber(
      count,
      RULE_SPLIT_SPOKE_COUNT_MIN,
      RULE_SPLIT_SPOKE_COUNT_MAX,
    ),
    inverted,
    kind: 'analytic',
    layout: 'spokes',
    rotationDegrees: normalizePhaseDegrees(rotationDegrees),
    thickness: normalizeThickness(thickness),
    twist: clamp(
      twist,
      RULE_SPLIT_SPIRAL_TWIST_MIN,
      RULE_SPLIT_SPIRAL_TWIST_MAX,
    ),
  };
}

export function createRuleSplitAnalyticClusteredNoiseSelector({
  aspect,
  density,
  detail,
  inverted = false,
  scale,
  seedValue,
}: {
  aspect: RuleSplitPatternAspect;
  density: number;
  detail: number;
  inverted?: boolean;
  scale: number;
  seedValue: number;
}): RuleSplitAnalyticClusteredNoiseSelector {
  return {
    aspect,
    density: normalizeOrganicDensity(density),
    detail: normalizeOrganicDetail(detail),
    inverted,
    kind: 'analytic',
    layout: 'clustered-noise',
    scale: normalizeOrganicScale(scale),
    seedValue: normalizeOrganicSeedValue(seedValue),
  };
}

export function createRuleSplitAnalyticMarbleSelector({
  aspect,
  density,
  detail,
  inverted = false,
  scale,
  seedValue,
  warp,
}: {
  aspect: RuleSplitPatternAspect;
  density: number;
  detail: number;
  inverted?: boolean;
  scale: number;
  seedValue: number;
  warp: number;
}): RuleSplitAnalyticMarbleSelector {
  return {
    aspect,
    density: normalizeOrganicDensity(density),
    detail: normalizeOrganicDetail(detail),
    inverted,
    kind: 'analytic',
    layout: 'marble',
    scale: normalizeOrganicScale(scale),
    seedValue: normalizeOrganicSeedValue(seedValue),
    warp: clamp(
      warp,
      RULE_SPLIT_MARBLE_WARP_MIN,
      RULE_SPLIT_MARBLE_WARP_MAX,
    ),
  };
}

export function createRuleSplitAnalyticCracksSelector({
  aspect,
  irregularity,
  inverted = false,
  scale,
  seedValue,
  thickness,
}: {
  aspect: RuleSplitPatternAspect;
  irregularity: number;
  inverted?: boolean;
  scale: number;
  seedValue: number;
  thickness: number;
}): RuleSplitAnalyticCracksSelector {
  return {
    aspect,
    irregularity: clamp(
      irregularity,
      RULE_SPLIT_CRACK_IRREGULARITY_MIN,
      RULE_SPLIT_CRACK_IRREGULARITY_MAX,
    ),
    inverted,
    kind: 'analytic',
    layout: 'cracks',
    scale: normalizeOrganicScale(scale),
    seedValue: normalizeOrganicSeedValue(seedValue),
    thickness: clamp(
      thickness,
      RULE_SPLIT_CRACK_THICKNESS_MIN,
      RULE_SPLIT_CRACK_THICKNESS_MAX,
    ),
  };
}

export function createDefaultRuleSplitSelector(
  layout: RuleSplitLayout,
  inverted = false,
): RuleSplitSelector {
  switch (layout) {
    case 'line':
      return createRuleSplitAnalyticLineSelector({
        angleDegrees: 90,
        inverted,
        position: 0,
      });
    case 'band':
      return createRuleSplitAnalyticBandSelector({
        angleDegrees: 90,
        inverted,
        position: 0,
        width: 0.25,
      });
    case 'wave':
      return createRuleSplitAnalyticWaveSelector({
        amplitude: 0.2,
        angleDegrees: 90,
        aspect: 'equal',
        inverted,
        phaseDegrees: 0,
        position: 0,
        wavelength: 0.35,
      });
    case 'ellipse':
    case 'rectangle':
    case 'diamond':
      return createRuleSplitAnalyticAreaSelector({
        centerX: 0.5,
        centerY: 0.5,
        height: 0.5,
        inverted,
        layout,
        width: 0.5,
      });
    case 'rings':
      return createRuleSplitAnalyticRingsSelector({
        aspect: 'equal',
        centerX: 0.5,
        centerY: 0.5,
        inverted,
        phaseDegrees: 0,
        spacing: 0.15,
        thickness: 0.5,
      });
    case 'bands':
      return createRuleSplitAnalyticBandsSelector({
        angleDegrees: 0,
        aspect: 'equal',
        centerX: 0.5,
        centerY: 0.5,
        inverted,
        phaseDegrees: 0,
        spacing: 0.15,
        thickness: 0.5,
      });
    case 'spokes':
      return createRuleSplitAnalyticSpokesSelector({
        aspect: 'equal',
        centerX: 0.5,
        centerY: 0.5,
        count: 8,
        inverted,
        rotationDegrees: 0,
        thickness: 0.5,
        twist: 0,
      });
    case 'clustered-noise':
      return createRuleSplitAnalyticClusteredNoiseSelector({
        aspect: 'equal',
        density: 0.5,
        detail: 0.5,
        inverted,
        scale: 0.25,
        seedValue: 1,
      });
    case 'marble':
      return createRuleSplitAnalyticMarbleSelector({
        aspect: 'equal',
        density: 0.5,
        detail: 0.55,
        inverted,
        scale: 0.18,
        seedValue: 1,
        warp: 0.65,
      });
    case 'cracks':
      return createRuleSplitAnalyticCracksSelector({
        aspect: 'equal',
        irregularity: 0.8,
        inverted,
        scale: 0.2,
        seedValue: 1,
        thickness: 0.1,
      });
    default:
      return unreachableLayout(layout);
  }
}

export function getRuleSplitLineNormal(
  selector:
    | RuleSplitAnalyticLineSelector
    | RuleSplitAnalyticBandSelector
    | RuleSplitAnalyticWaveSelector
    | RuleSplitAnalyticBandsSelector,
): readonly [x: number, y: number] {
  const radians = selector.angleDegrees * Math.PI / 180;

  return [Math.sin(radians), Math.cos(radians)];
}

export function getMaximumActiveRuleStateCount(
  primaryStateCount: number,
  settings: Pick<RuleSplitSettings, 'enabled' | 'secondaryRule'>,
) {
  const normalizedPrimaryStateCount = normalizeRuleStateCount(
    primaryStateCount,
  );

  return settings.enabled
    ? Math.max(
        normalizedPrimaryStateCount,
        normalizeRuleStateCount(settings.secondaryRule.stateCount),
      )
    : normalizedPrimaryStateCount;
}

export function createRuleSplitTransition(
  rule: {
    birth: readonly number[];
    id: string;
    name: string;
    stateCount: number;
    survival: readonly number[];
  },
): RuleSplitTransition {
  return {
    birth: [...rule.birth] as RuleNeighborCount[],
    id: rule.id,
    name: rule.name,
    stateCount: normalizeRuleStateCount(rule.stateCount),
    survival: [...rule.survival] as RuleNeighborCount[],
  };
}

export function cloneRuleSplitSettings(
  settings: RuleSplitSettings,
): RuleSplitSettings {
  return {
    enabled: settings.enabled,
    selector: cloneRuleSplitSelector(settings.selector),
    secondaryRule: createRuleSplitTransition(settings.secondaryRule),
    secondaryRulePresetSource: settings.secondaryRulePresetSource
      ? { ...settings.secondaryRulePresetSource }
      : null,
  };
}

export function cloneRuleSplitSelector(
  selector: RuleSplitSelector,
): RuleSplitSelector {
  switch (selector.layout) {
    case 'line':
      return createRuleSplitAnalyticLineSelector(selector);
    case 'band':
      return createRuleSplitAnalyticBandSelector(selector);
    case 'wave':
      return createRuleSplitAnalyticWaveSelector(selector);
    case 'ellipse':
    case 'rectangle':
    case 'diamond':
      return createRuleSplitAnalyticAreaSelector(selector);
    case 'rings':
      return createRuleSplitAnalyticRingsSelector(selector);
    case 'bands':
      return createRuleSplitAnalyticBandsSelector(selector);
    case 'spokes':
      return createRuleSplitAnalyticSpokesSelector(selector);
    case 'clustered-noise':
      return createRuleSplitAnalyticClusteredNoiseSelector(selector);
    case 'marble':
      return createRuleSplitAnalyticMarbleSelector(selector);
    case 'cracks':
      return createRuleSplitAnalyticCracksSelector(selector);
    default:
      return unreachableLayout(selector);
  }
}

function normalizeLineAngle(value: number) {
  return clamp(
    value,
    RULE_SPLIT_LINE_ANGLE_MIN,
    RULE_SPLIT_LINE_ANGLE_MAX,
  );
}

function normalizeLinePosition(value: number) {
  return clamp(
    value,
    RULE_SPLIT_LINE_POSITION_MIN,
    RULE_SPLIT_LINE_POSITION_MAX,
  );
}

function normalizeLayoutCenter(value: number) {
  return clamp(
    value,
    RULE_SPLIT_LAYOUT_CENTER_MIN,
    RULE_SPLIT_LAYOUT_CENTER_MAX,
  );
}

function normalizeLayoutSize(value: number) {
  return clamp(
    value,
    RULE_SPLIT_LAYOUT_SIZE_MIN,
    RULE_SPLIT_LAYOUT_SIZE_MAX,
  );
}

function normalizeThickness(value: number) {
  return clamp(
    value,
    RULE_SPLIT_THICKNESS_MIN,
    RULE_SPLIT_THICKNESS_MAX,
  );
}

function normalizePhaseDegrees(value: number) {
  return clamp(value, RULE_SPLIT_PHASE_MIN, RULE_SPLIT_PHASE_MAX);
}

function normalizeOrganicDensity(value: number) {
  return clamp(
    value,
    RULE_SPLIT_ORGANIC_DENSITY_MIN,
    RULE_SPLIT_ORGANIC_DENSITY_MAX,
  );
}

function normalizeOrganicDetail(value: number) {
  return clamp(
    value,
    RULE_SPLIT_ORGANIC_DETAIL_MIN,
    RULE_SPLIT_ORGANIC_DETAIL_MAX,
  );
}

function normalizeOrganicScale(value: number) {
  return clamp(
    value,
    RULE_SPLIT_ORGANIC_SCALE_MIN,
    RULE_SPLIT_ORGANIC_SCALE_MAX,
  );
}

function normalizeOrganicSeedValue(value: number) {
  return normalizeWholeNumber(
    value,
    RULE_SPLIT_ORGANIC_SEED_MIN,
    RULE_SPLIT_ORGANIC_SEED_MAX,
  );
}

function normalizeWholeNumber(value: number, minimum: number, maximum: number) {
  return clamp(Math.round(value), minimum, maximum);
}

function unreachableLayout(layout: never): never {
  throw new Error(`Unsupported rule split layout: ${String(layout)}`);
}
