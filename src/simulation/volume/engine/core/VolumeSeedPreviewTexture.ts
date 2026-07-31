import {
  DataTexture,
  NearestFilter,
  RGBAFormat,
  UnsignedByteType,
} from 'three';
import { createVolumeSeedState } from '../../seeding/createVolumeSeedState';
import type { VolumeEngineSettings } from '../volumeEngineTypes';

export class VolumeSeedPreviewTexture {
  readonly texture: DataTexture;

  constructor(settings: VolumeEngineSettings) {
    const { data, layout } = createVolumeSeedState(settings);

    this.texture = new DataTexture(
      data,
      layout.atlasWidth,
      layout.atlasHeight,
      RGBAFormat,
      UnsignedByteType,
    );
    this.texture.magFilter = NearestFilter;
    this.texture.minFilter = NearestFilter;
    this.texture.generateMipmaps = false;
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}
