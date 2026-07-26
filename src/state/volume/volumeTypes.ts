export type VolumeGridDimensions = {
  width: number;
  height: number;
  depth: number;
};

export type VolumeInstrumentState = {
  autoRotate: boolean;
  backgroundColor: string;
  cameraResetToken: number;
  gridDimensions: VolumeGridDimensions;
  liveColor: string;
  seedValue: string;
};

export type VolumeInstrumentActions = {
  randomizeSeed: () => void;
  resetCamera: () => void;
  setAutoRotate: (autoRotate: boolean) => void;
  setBackgroundColor: (backgroundColor: string) => void;
  setCubicResolution: (resolution: number) => void;
  setLiveColor: (liveColor: string) => void;
};

export type VolumeInstrumentStore =
  & VolumeInstrumentState
  & VolumeInstrumentActions;
