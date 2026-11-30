import type {
  SpecimenId,
  SpecimenSelection,
} from '../../constants/specimens';
import type { TonalGradientStyleSelection } from '../../visual/tonalGradientGenerator';
import type { LayerGradientRolls } from '../../visual/layerGradientRandomizer';
import type { VisualFamilyLayer } from '../../visual/visualFamilyColorGenerator';
import type { VisualGenerationContext } from '../../visual/visualGenerationContext';
import type {
  AgeLayerRandomizerStyleSelection,
  RefractoryLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
} from '../../visual/visualLayerRandomizerContract';
import type {
  InstrumentRandomizerFocus,
  InstrumentRandomizerFocusSelection,
  RegionPairingId,
  RegionPairingSelection,
  SharedRandomizerStrategies,
  VisualFamilyStrategySelection,
} from './randomizerStrategyTypes';

export type RandomizerLockSection =
  | 'ageLength'
  | 'ageLoop'
  | 'agePalette'
  | 'backgroundColor'
  | 'cellSizing'
  | 'surfaceHeights'
  | 'trailLength'
  | 'trailLoop'
  | 'trailPalette'
  | 'trailOnset'
  | 'seed'
  | 'seedAgeStamp'
  | 'seedMode'
  | 'seedRegion'
  | 'seedVariant'
  | 'composition'
  | 'visual'
  | 'rule'
  | 'regionLayout'
  | 'regionBRule'
  | 'regionBComposition'
  | 'ruleNeighborhood';

export type RandomizerLocks = Record<RandomizerLockSection, boolean>;
export type SeedLockBehavior = 'keep-grid' | 'reapply';

export type VisualRandomizerOverride = 'none' | 'lineage-tonal';

export type RandomizerStrategies = Omit<
  SharedRandomizerStrategies,
  'ageGradient'
> & {
  ageGradient: AgeLayerRandomizerStyleSelection;
  instrument: InstrumentRandomizerFocusSelection;
  refractoryGradient: RefractoryLayerRandomizerStyleSelection;
  trailGradient: TrailLayerRandomizerStyleSelection;
  tonalGradient: TonalGradientStyleSelection;
  visualFamily: VisualFamilyStrategySelection;
  regionPairing: RegionPairingSelection;
  specimen: SpecimenSelection;
};

export type RandomizerStrategyTarget = keyof RandomizerStrategies;

export type RandomizerState = {
  // The focus the last Randomize action used (Any's pick, the chosen focus,
  // or its Random fallback), kept for the session only; null until the first
  // Randomize. Under Any, the Randomizer screen's Rule, Seed, and Visual
  // buttons (and their home-panel shortcuts) reuse it.
  lastUsedFocus: InstrumentRandomizerFocus | null;
  // The pairing the last Regions roll used (the Pairing shuffle, or a full
  // roll in the Regions focus), kept for the session only; null until one.
  lastUsedRegionPairing: RegionPairingId | null;
  // The specimen the last Specimens roll staged (session only).
  lastUsedSpecimen: SpecimenId | null;

  visualGenerationContext: VisualGenerationContext;
  locks: RandomizerLocks;
  strategies: RandomizerStrategies;
  preferCuratedRules: boolean;
  seedLockBehavior: SeedLockBehavior;
  visualRandomizerOverride: VisualRandomizerOverride;
  // What each layer's last style shuffle rolled, with the stops it produced
  // (session only). The controls name it while those stops remain.
  layerGradientRolls: LayerGradientRolls;
};

export type RandomizerActions = {
  randomizeInstrument: () => void;
  randomizeAllInstrument: () => void;
  randomizeSeedSection: () => void;
  randomizeSeedSectionInFocus: () => void;
  randomizeVisualSection: () => void;
  randomizeVisualSectionInFocus: () => void;
  randomizeRuleSection: () => void;
  randomizeRuleSectionInFocus: () => void;
  // A Regions roll in one pairing (the Pairing selector's, or any). It turns
  // regions on for good, as a local Regions action, unlike a full roll's
  // temporary regions.
  randomizeRegionPairing: () => void;
  // A Specimens roll staging one specimen (the Specimen selector's, or any).
  randomizeSpecimen: () => void;
  randomizeRuleForCurrentNeighborhood: () => void;
  randomizeAgeGradient: () => void;
  randomizeAgeGradientStopColors: () => void;
  randomizeTrailGradient: () => void;
  randomizeTrailGradientStopColors: () => void;
  randomizeVisualFamily: () => void;
  randomizeRefractoryGradient: () => void;
  randomizeRefractoryGradientStopColors: () => void;
  generateLineageTonalGradient: () => void;
  setRandomizerStrategy: <TTarget extends RandomizerStrategyTarget>(
    target: TTarget,
    strategy: RandomizerStrategies[TTarget],
  ) => void;
  resetRandomizerLocks: () => void;
  setPreferCuratedRules: (preferCuratedRules: boolean) => void;
  setSeedLockBehavior: (behavior: SeedLockBehavior) => void;
  // Recolors the gradients for one of a layer's swatches (paletteRecolor.ts).
  setPaletteColor: (
    layer: VisualFamilyLayer,
    index: number,
    color: string,
  ) => void;
  setVisualRandomizerOverride: (override: VisualRandomizerOverride) => void;
  toggleRandomizerLock: (section: RandomizerLockSection) => void;
};

export type RandomizerStore = RandomizerState & RandomizerActions;

export type {
  InstrumentRandomizerFocus,
  VisualFamilyStrategySelection,
} from './randomizerStrategyTypes';
export type {
  AgeLayerRandomizerStyleSelection,
  RefractoryLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
} from '../../visual/visualLayerRandomizerContract';
