import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type { EngineVisualSettings } from '../engineTypes';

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

  invert(visualSettings: EngineVisualSettings, lineageId: number) {
    this.materials.invertState.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.materials.invertState.uniforms.agePhase.value = visualSettings.ageGradient.ageStep;
    this.materials.invertState.uniforms.lineageId.value = lineageId;
    this.resources.renderMaterial(this.materials.invertState, this.targets.writeTarget);
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapStateTargets();
  }
}
