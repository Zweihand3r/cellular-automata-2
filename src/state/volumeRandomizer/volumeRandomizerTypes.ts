import type { LayerGradientRolls } from '../../visual/layerGradientRandomizer';
import type { VisualFamilyLayer } from '../../visual/visualFamilyColorGenerator';
import type { VisualGenerationContext } from '../../visual/visualGenerationContext';
import type {
  AgeLayerRandomizerStyleSelection,
  RefractoryLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
} from '../../visual/visualLayerRandomizerContract';
import type {
  SharedRandomizerStrategies,
  VisualFamilyStrategySelection,
  VolumeRandomizerFocus,
  VolumeRandomizerFocusSelection,
} from '../randomizer/randomizerStrategyTypes';

export type VolumeRandomizerLockSection =
  | 'ageLength'
  | 'ageLoop'
  | 'agePalette'
  | 'backgroundColor'
  | 'cellSizing'
  | 'composition'
  | 'rule'
  | 'ruleNeighborhood'
  | 'seed'
  | 'seedAgeStamp'
  | 'seedMode'
  | 'seedRegion'
  | 'seedVariant'
  | 'trailLength'
  | 'trailLoop'
  | 'trailPalette'
  | 'trailOnset'
  | 'visual';

export type VolumeRandomizerLocks = Record<
  VolumeRandomizerLockSection,
  boolean
>;
export type VolumeSeedLockBehavior = 'keep-volume' | 'reapply';

export type VolumeRandomizerStrategies = Omit<
  SharedRandomizerStrategies,
  'ageGradient'
> & {
  ageGradient: AgeLayerRandomizerStyleSelection;
  instrument: VolumeRandomizerFocusSelection;
  refractoryGradient: RefractoryLayerRandomizerStyleSelection;
  trailGradient: TrailLayerRandomizerStyleSelection;
  visualFamily: VisualFamilyStrategySelection;
};

export type VolumeRandomizerStrategyTarget = keyof VolumeRandomizerStrategies;

export type VolumeRandomizerState = {
  visualGenerationContext: VisualGenerationContext;
  // The focus the last Randomize action used (session only): Any's pick, the
  // chosen focus, or its Random fallback. Under Any, the Randomizer screen's
  // section buttons (and their home-panel shortcuts) reuse it.
  lastUsedFocus: VolumeRandomizerFocus | null;
  strategies: VolumeRandomizerStrategies;
  locks: VolumeRandomizerLocks;
  preferCuratedRules: boolean;
  seedLockBehavior: VolumeSeedLockBehavior;
  // What each layer's last style shuffle rolled, with the stops it produced
  // (session only). The controls name it while those stops remain.
  layerGradientRolls: LayerGradientRolls;
};

export type VolumeRandomizerActions = {
  randomizeAgeGradient: () => void;
  randomizeAgeGradientStopColors: () => void;
  randomizeAllInstrument: () => void;
  randomizeInstrument: () => void;
  randomizeRefractoryGradient: () => void;
  randomizeRefractoryGradientStopColors: () => void;
  randomizeTrailGradient: () => void;
  randomizeTrailGradientStopColors: () => void;
  randomizeVisualFamily: () => void;
  randomizeRuleForCurrentNeighborhood: () => void;
  randomizeRuleSection: () => void;
  randomizeRuleSectionInFocus: () => void;
  randomizeSeedSection: () => void;
  randomizeSeedSectionInFocus: () => void;
  randomizeVisualSection: () => void;
  randomizeVisualSectionInFocus: () => void;
  resetRandomizerLocks: () => void;
  setRandomizerStrategy: <TTarget extends VolumeRandomizerStrategyTarget>(
    target: TTarget,
    strategy: VolumeRandomizerStrategies[TTarget],
  ) => void;
  setPreferCuratedRules: (preferCuratedRules: boolean) => void;
  setSeedLockBehavior: (behavior: VolumeSeedLockBehavior) => void;
  // Recolors the gradients for one of a layer's swatches (paletteRecolor.ts).
  setPaletteColor: (
    layer: VisualFamilyLayer,
    index: number,
    color: string,
  ) => void;
  toggleRandomizerLock: (section: VolumeRandomizerLockSection) => void;
};

export type VolumeRandomizerStore = VolumeRandomizerState & VolumeRandomizerActions;

export type {
  VisualFamilyStrategySelection,
  VolumeRandomizerFocus,
} from '../randomizer/randomizerStrategyTypes';
export type {
  AgeLayerRandomizerStyleSelection,
  RefractoryLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
} from '../../visual/visualLayerRandomizerContract';
