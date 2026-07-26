import {
  NearestFilter,
  RGBAFormat,
  UnsignedByteType,
  WebGLRenderTarget,
} from 'three';
import type { VolumeAtlasLayout } from '../../atlas/volumeAtlasLayout';

export class VolumeSimulationTargets {
  private readonly targets: [
    WebGLRenderTarget,
    WebGLRenderTarget,
  ];
  private readTargetIndex = 0;

  constructor(layout: VolumeAtlasLayout) {
    this.targets = [
      createTarget(layout.atlasWidth, layout.atlasHeight),
      createTarget(layout.atlasWidth, layout.atlasHeight),
    ];
  }

  get readTarget() {
    return this.targets[this.readTargetIndex];
  }

  get writeTarget() {
    return this.targets[1 - this.readTargetIndex];
  }

  forEach(callback: (target: WebGLRenderTarget) => void) {
    this.targets.forEach(callback);
  }

  swap() {
    this.readTargetIndex = 1 - this.readTargetIndex;
  }

  dispose() {
    this.targets.forEach((target) => target.dispose());
  }
}

function createTarget(width: number, height: number) {
  const target = new WebGLRenderTarget(width, height, {
    depthBuffer: false,
    format: RGBAFormat,
    magFilter: NearestFilter,
    minFilter: NearestFilter,
    stencilBuffer: false,
    type: UnsignedByteType,
  });
  target.texture.generateMipmaps = false;

  return target;
}
