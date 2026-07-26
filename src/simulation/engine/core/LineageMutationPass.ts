import type { LineageMutation } from '../../lineageEncoding';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';

export class LineageMutationPass {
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

  apply(mutation: LineageMutation) {
    this.materials.lineageMutation.uniforms.stateTexture.value =
      this.targets.readTarget.texture;
    this.materials.lineageMutation.uniforms.mutationMode.value =
      mutation.type === 'reset-to-indexed' ? 1 : 0;

    if (mutation.type === 'remove-indexed') {
      this.materials.lineageMutation.uniforms.lineageId.value = Math.max(
        0,
        Math.min(7, Math.floor(mutation.lineageId)),
      );
    }

    this.resources.renderMaterial(
      this.materials.lineageMutation,
      this.targets.writeTarget,
    );
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapStateTargets();
  }
}
