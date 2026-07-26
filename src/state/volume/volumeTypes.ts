import type { Lineage } from '../../constants/lineages';
import type { SeedLineageStampMode } from '../../constants/seedOptions';
import type { LineageMutation } from '../../simulation/lineageEncoding';
import type {
  SeedParameterValue,
  SeedParameterValues,
} from '../../simulation/seeding/seedTypes';
import type { VolumeSeedPatternId } from '../../simulation/volume/seeding/volumeSeedTypes';

export type VolumeGridDimensions = {
  width: number;
  height: number;
  depth: number;
};

export type VolumeNeighborhoodId = 'von-neumann-6' | 'moore-26';
export type VolumeColorMode = 'mono' | 'age';

export type VolumeInstrumentState = {
  autoRotate: boolean;
  backgroundColor: string;
  birth: number[];
  cameraResetToken: number;
  clearToken: number;
  colorMode: VolumeColorMode;
  gridDimensions: VolumeGridDimensions;
  isPlaying: boolean;
  lineageColorEnabled: boolean;
  lineageMixAmount: number;
  lineageMutation: LineageMutation | null;
  lineageMutationToken: number;
  lineages: Lineage[];
  liveColor: string;
  neighborhoodId: VolumeNeighborhoodId;
  selectedLineageId: number;
  seedApplyToken: number;
  seedLineageStampMode: SeedLineageStampMode;
  seedParameters: SeedParameterValues;
  seedPatternId: VolumeSeedPatternId;
  seedValue: string;
  speed: number;
  stepToken: number;
  survival: number[];
  wrapVolume: boolean;
};

export type VolumeInstrumentActions = {
  applySeed: () => void;
  clearVolume: () => void;
  createLineage: () => void;
  deleteLineage: (lineageId: number) => void;
  reseedVolume: () => void;
  resetCamera: () => void;
  selectLineage: (lineageId: number) => void;
  setAutoRotate: (autoRotate: boolean) => void;
  setBackgroundColor: (backgroundColor: string) => void;
  setColorMode: (colorMode: VolumeColorMode) => void;
  setCubicResolution: (resolution: number) => void;
  setLineageColorEnabled: (lineageColorEnabled: boolean) => void;
  setLineageIdentityColor: (lineageId: number, color: string) => void;
  setLineageMixAmount: (lineageMixAmount: number) => void;
  setLiveColor: (liveColor: string) => void;
  setNeighborhoodId: (neighborhoodId: VolumeNeighborhoodId) => void;
  setSeedLineageStampMode: (
    seedLineageStampMode: SeedLineageStampMode,
  ) => void;
  setSeedParameter: (
    parameterId: string,
    value: SeedParameterValue,
  ) => void;
  selectSeedPattern: (seedPatternId: VolumeSeedPatternId) => void;
  setSpeed: (speed: number) => void;
  setWrapVolume: (wrapVolume: boolean) => void;
  stepOnce: () => void;
  toggleBirthCount: (count: number) => void;
  togglePlaying: () => void;
  toggleSurvivalCount: (count: number) => void;
};

export type VolumeInstrumentStore =
  & VolumeInstrumentState
  & VolumeInstrumentActions;
