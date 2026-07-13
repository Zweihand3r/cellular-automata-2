import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type { EngineVisualSettings } from '../engineTypes';
import { canvasTransformToUniform, type CanvasTransformType } from '../../canvasTransforms';

export class GridMutationPass {
  private readonly resources: EngineResources;
  private readonly targets: EngineTargets;
  private readonly materials: EngineMaterials;

  constructor(
    resources: EngineResources,
    targets: EngineTargets,
    materials: EngineMaterials,
  ) {
    this.resources = resources;
    this.targets = targets;
    this.materials = materials;
  }

  transform(
    transformType: CanvasTransformType,
    visualSettings: EngineVisualSettings,
    lineageId: number,
  ) {
    this.materials.canvasTransform.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.materials.canvasTransform.uniforms.agePhase.value = visualSettings.ageGradient.ageStep;
    this.materials.canvasTransform.uniforms.lineageId.value = lineageId;
    this.materials.canvasTransform.uniforms.transformType.value = canvasTransformToUniform(transformType);
    this.resources.renderMaterial(this.materials.canvasTransform, this.targets.writeTarget);
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapStateTargets();
  }
}
