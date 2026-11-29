import type { GridMetrics } from '../engine/engineTypes';
import type { SeedAgeStampMode } from '../../constants/seedOptions';
import type { FixedPatternSettings } from '../patterns/fixedPattern';

export type SeedPatternId =
  | 'noise'
  | 'lines'
  | 'lattice'
  | 'shape'
  | 'spokes'
  | 'contours';

export type SeedModeId = SeedPatternId | 'fixed' | 'image';
export type SeedPreviewInspectionMode = 'age' | 'refractory';
export type SeedParameterValue = number | string;
export type SeedParameterValues = Record<string, SeedParameterValue>;

export type SeedSettings = {
  ageStampMode: SeedAgeStampMode;
  inverted: boolean;
  patternId: SeedPatternId;
  region: SeedRegion;
  seedValue: string;
  parameters: SeedParameterValues;
};

export type SeedRegion = {
  height: number;
  width: number;
  xOffset: number;
  yOffset: number;
};

export type VolumeSeedRegion = SeedRegion & {
  depth: number;
  zOffset: number;
};

export type ImageSeedInterpretation = 'binary' | 'brightness-age' | 'hue';
export type ImageSeedMaskSource = 'luminance' | 'alpha';
export type ImageSeedFit = 'contain' | 'cover' | 'stretch';

export type ImageSeedAsset = {
  bitmap: ImageBitmap;
  fileName: string;
  height: number;
  revision: number;
  width: number;
};

export type ImageSeedSettings = {
  fit: ImageSeedFit;
  interpretation: ImageSeedInterpretation;
  maskSource: ImageSeedMaskSource;
  threshold: number;
  inverted: boolean;
};

export type FixedPatternSeedSettings = FixedPatternSettings & {
  ageStampMode: SeedAgeStampMode;
  seedValue: string;
};

export type SeedSource =
  | {
      type: 'pattern';
      lineageIds: readonly number[];
      settings: SeedSettings;
    }
  | {
      type: 'image';
      asset: ImageSeedAsset;
      lineageIds: readonly number[];
      settings: ImageSeedSettings;
    }
  | {
      type: 'fixed-pattern';
      lineageIds: readonly number[];
      settings: FixedPatternSeedSettings;
    };

export type SeedBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type SeedNumberParameter = {
  type: 'number';
  id: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
};

export type SeedSelectParameter = {
  type: 'select';
  id: string;
  label: string;
  defaultValue: string;
  options: SeedSelectOption[];
};

export type SeedSelectOption = {
  value: string;
  label: string;
};

export type SeedParameter = SeedNumberParameter | SeedSelectParameter;

export type SeedPatternDefinition = {
  id: SeedPatternId;
  name: string;
  description: string;
  stochastic: boolean;
  variantParameterId?: string;
  getParameters: (gridMetrics: GridMetrics) => SeedParameter[];
};

export type SeedPreset = {
  id: string;
  name: string;
  patternId: SeedPatternId;
  parameters: (gridMetrics: GridMetrics) => SeedParameterValues;
  seedValue?: string;
  // Listed in preset menus but never rolled, until a focus adopts it.
  menuOnly?: boolean;
};

export type SeedCellContext = {
  x: number;
  y: number;
  localX: number;
  localY: number;
  centeredX: number;
  centeredY: number;
  gridCenteredX: number;
  gridCenteredY: number;
  boundsWidth: number;
  boundsHeight: number;
  gridWidth: number;
  gridHeight: number;
  parameters: SeedParameterValues;
  seedValue: string;
};
