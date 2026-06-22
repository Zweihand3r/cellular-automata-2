import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';

export class LineageCleanupPass {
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

  removeLineage(lineageId: number) {
    this.materials.lineageCleanup.uniforms.stateTexture.value =
      this.targets.readTarget.texture;
    this.materials.lineageCleanup.uniforms.lineageId.value = Math.max(
      0,
      Math.min(7, Math.floor(lineageId)),
    );
    this.resources.renderMaterial(this.materials.lineageCleanup, this.targets.writeTarget);
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapStateTargets();
  }
}
