import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';

export class StateCountMutationPass {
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

  normalize(stateCount: number) {
    this.materials.stateCountMutation.uniforms.stateTexture.value =
      this.targets.readTarget.texture;
    this.materials.stateCountMutation.uniforms.stateCount.value = stateCount;
    this.resources.renderMaterial(
      this.materials.stateCountMutation,
      this.targets.writeTarget,
    );
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapStateTargets();
  }
}
