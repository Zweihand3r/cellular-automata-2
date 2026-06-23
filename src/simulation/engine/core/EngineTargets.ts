import {
  Color,
  NearestFilter,
  RGBAFormat,
  UnsignedByteType,
  WebGLRenderTarget,
} from 'three';
import type { EngineResources } from './EngineResources';

export class EngineTargets {
  private targets: [WebGLRenderTarget, WebGLRenderTarget];
  private trailTargets: [WebGLRenderTarget, WebGLRenderTarget];
  private readTargetIndex = 0;
  private trailReadTargetIndex = 0;
  displayTarget: WebGLRenderTarget;
  effectTarget: WebGLRenderTarget;
  private widthValue: number;
  private heightValue: number;

  constructor(width: number, height: number) {
    this.widthValue = width;
    this.heightValue = height;
    this.targets = [
      createTarget(this.widthValue, this.heightValue),
      createTarget(this.widthValue, this.heightValue),
    ];
    this.trailTargets = [
      createTarget(this.widthValue, this.heightValue),
      createTarget(this.widthValue, this.heightValue),
    ];
    this.displayTarget = createTarget(this.widthValue, this.heightValue);
    this.effectTarget = createTarget(this.widthValue, this.heightValue);
  }

  get width() {
    return this.widthValue;
  }

  get height() {
    return this.heightValue;
  }

  get readTarget() {
    return this.targets[this.readTargetIndex];
  }

  get writeTarget() {
    return this.targets[1 - this.readTargetIndex];
  }

  get trailReadTarget() {
    return this.trailTargets[this.trailReadTargetIndex];
  }

  get trailWriteTarget() {
    return this.trailTargets[1 - this.trailReadTargetIndex];
  }

  swapStateTargets() {
    this.readTargetIndex = 1 - this.readTargetIndex;
  }

  swapTrailTargets() {
    this.trailReadTargetIndex = 1 - this.trailReadTargetIndex;
  }

  resize(width: number, height: number) {
    this.disposeTargets();
    this.widthValue = width;
    this.heightValue = height;
    this.readTargetIndex = 0;
    this.trailReadTargetIndex = 0;
    this.targets = [createTarget(width, height), createTarget(width, height)];
    this.trailTargets = [createTarget(width, height), createTarget(width, height)];
    this.displayTarget = createTarget(width, height);
    this.effectTarget = createTarget(width, height);
  }

  clearStateTarget(resources: EngineResources, target: WebGLRenderTarget) {
    resources.clearTarget(target, 0x000000);
  }

  clearTrailTargets(resources: EngineResources, backgroundColor: [number, number, number]) {
    const [red, green, blue] = backgroundColor;

    this.trailTargets.forEach((target) => {
      resources.clearTarget(target, new Color(red, green, blue));
    });
    this.trailReadTargetIndex = 0;
  }

  dispose() {
    this.disposeTargets();
  }

  private disposeTargets() {
    this.targets.forEach((target) => target.dispose());
    this.trailTargets.forEach((target) => target.dispose());
    this.displayTarget.dispose();
    this.effectTarget.dispose();
  }
}

function createTarget(width: number, height: number) {
  return new WebGLRenderTarget(width, height, {
    format: RGBAFormat,
    type: UnsignedByteType,
    magFilter: NearestFilter,
    minFilter: NearestFilter,
    depthBuffer: false,
    stencilBuffer: false,
  });
}
