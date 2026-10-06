import { getStateCountMutationFragmentShader } from '../../shaders/stateCountMutationFragment';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';
import type { EngineRuleSplitSettings } from '../engineTypes';
import { usesRegionalRuleStateCount } from '../ruleSplitConfiguration';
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

  setRuleConfiguration(
    stateCount: number,
    ruleSplitSettings: EngineRuleSplitSettings,
  ) {
    const fragmentShader = getStateCountMutationFragmentShader(
      usesRegionalRuleStateCount(stateCount, ruleSplitSettings)
        ? getRuleSplitSelectorShaderKind(ruleSplitSettings.selector)
        : 'none',
    );

    if (this.materials.stateCountMutation.fragmentShader !== fragmentShader) {
      this.materials.stateCountMutation.fragmentShader = fragmentShader;
      this.materials.stateCountMutation.needsUpdate = true;
    }

    this.materials.stateCountMutation.uniforms.stateCount.value = stateCount;
    this.materials.stateCountMutation.uniforms.secondaryStateCount.value =
      ruleSplitSettings.secondaryRuleMasks.stateCount;
  }

  normalize() {
    this.materials.stateCountMutation.uniforms.stateTexture.value =
      this.targets.readTarget.texture;
    this.resources.renderMaterial(
      this.materials.stateCountMutation,
      this.targets.writeTarget,
    );
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapStateTargets();
  }
}
