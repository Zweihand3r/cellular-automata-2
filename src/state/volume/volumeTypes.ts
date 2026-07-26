export type VolumeGridDimensions = {
  width: number;
  height: number;
  depth: number;
};

export type VolumeNeighborhoodId = 'von-neumann-6' | 'moore-26';
export type VolumeSeedMode = 'noise' | 'sphere';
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
  liveColor: string;
  neighborhoodId: VolumeNeighborhoodId;
  seedApplyToken: number;
  seedDensity: number;
  seedMode: VolumeSeedMode;
  seedRadius: number;
  seedValue: string;
  speed: number;
  stepToken: number;
  survival: number[];
  wrapVolume: boolean;
};

export type VolumeInstrumentActions = {
  applySeed: () => void;
  clearVolume: () => void;
  reseedVolume: () => void;
  resetCamera: () => void;
  setAutoRotate: (autoRotate: boolean) => void;
  setBackgroundColor: (backgroundColor: string) => void;
  setColorMode: (colorMode: VolumeColorMode) => void;
  setCubicResolution: (resolution: number) => void;
  setLiveColor: (liveColor: string) => void;
  setNeighborhoodId: (neighborhoodId: VolumeNeighborhoodId) => void;
  setSeedDensity: (seedDensity: number) => void;
  setSeedMode: (seedMode: VolumeSeedMode) => void;
  setSeedRadius: (seedRadius: number) => void;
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
