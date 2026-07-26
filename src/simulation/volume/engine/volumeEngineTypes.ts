import type { VolumeGridDimensions } from '../../../state/volume/volumeTypes';

export type VolumePreviewSettings = {
  autoRotate: boolean;
  backgroundColor: string;
  gridDimensions: VolumeGridDimensions;
  liveColor: string;
  seedValue: string;
};

export type VolumeAutomataEngineOptions = VolumePreviewSettings & {
  canvas: HTMLCanvasElement;
};
