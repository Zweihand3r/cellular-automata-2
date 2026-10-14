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
  private persistenceTargets: [WebGLRenderTarget, WebGLRenderTarget];
  private readTargetIndex = 0;
  private persistenceReadTargetIndex = 0;
  displayTarget: WebGLRenderTarget;
  effectTarget: WebGLRenderTarget;
  private widthValue: number;
  private heightValue: number;
  private stateRevisionValue = 0;

  constructor(width: number, height: number) {
    this.widthValue = width;
    this.heightValue = height;
    this.targets = [
      createTarget(this.widthValue, this.heightValue),
      createTarget(this.widthValue, this.heightValue),
    ];
    this.persistenceTargets = [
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

  get stateRevision() {
    return this.stateRevisionValue;
  }

  /** Direct writes to the read target (seeding) must also invalidate readback caches. */
  markStateChanged() {
    this.stateRevisionValue += 1;
  }

  get readTarget() {
    return this.targets[this.readTargetIndex];
  }

  get writeTarget() {
    return this.targets[1 - this.readTargetIndex];
  }

  get persistenceReadTarget() {
    return this.persistenceTargets[this.persistenceReadTargetIndex];
  }

  get persistenceWriteTarget() {
    return this.persistenceTargets[1 - this.persistenceReadTargetIndex];
  }

  swapStateTargets() {
    this.readTargetIndex = 1 - this.readTargetIndex;
    this.markStateChanged();
  }

  swapPersistenceTargets() {
    this.persistenceReadTargetIndex = 1 - this.persistenceReadTargetIndex;
  }

  resize(width: number, height: number) {
    this.disposeTargets();
    this.markStateChanged();
    this.widthValue = width;
    this.heightValue = height;
    this.readTargetIndex = 0;
    this.persistenceReadTargetIndex = 0;
    this.targets = [createTarget(width, height), createTarget(width, height)];
    this.persistenceTargets = [createTarget(width, height), createTarget(width, height)];
    this.displayTarget = createTarget(width, height);
    this.effectTarget = createTarget(width, height);
  }

  clearStateTarget(resources: EngineResources, target: WebGLRenderTarget) {
    resources.clearTarget(target, 0x000000);
    if (target === this.readTarget) {
      this.markStateChanged();
    }
  }

  clearPersistenceTargets(resources: EngineResources, backgroundColor: [number, number, number]) {
    const [red, green, blue] = backgroundColor;

    this.persistenceTargets.forEach((target) => {
      resources.clearTarget(target, new Color(red, green, blue));
    });
    this.persistenceReadTargetIndex = 0;
  }

  dispose() {
    this.disposeTargets();
  }

  private disposeTargets() {
    this.targets.forEach((target) => target.dispose());
    this.persistenceTargets.forEach((target) => target.dispose());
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
