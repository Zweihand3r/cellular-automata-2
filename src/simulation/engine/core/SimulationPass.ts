import type { NeighborhoodRuleMasks } from '../../rules/ruleNeighborhood';
import { getRuleStepFragmentShader } from '../../shaders/rules';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type { EngineVisualSettings } from '../engineTypes';

export class SimulationPass {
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

  setWrapGrid(wrapGrid: boolean) {
    this.materials.step.uniforms.wrapGrid.value = wrapGrid;
  }

  setRuleMasks(ruleMasks: NeighborhoodRuleMasks) {
    const fragmentShader = getRuleStepFragmentShader(ruleMasks.neighborhoodId);

    if (this.materials.step.fragmentShader !== fragmentShader) {
      this.materials.step.fragmentShader = fragmentShader;
      this.materials.step.needsUpdate = true;
    }

    this.materials.step.uniforms.birthMask.value = ruleMasks.birth;
    this.materials.step.uniforms.survivalMask.value = ruleMasks.survival;
  }

  setSelectedLineageId(selectedLineageId: number) {
    this.materials.step.uniforms.selectedLineageId.value = selectedLineageId;
  }

  setVisualSettings(visualSettings: EngineVisualSettings) {
    this.materials.step.uniforms.ageStep.value = visualSettings.ageGradient.ageStep;
    this.materials.step.uniforms.ageLoop.value = visualSettings.ageLoop;
    this.materials.step.uniforms.decayStep.value = visualSettings.decayGradient.ageStep;
    this.materials.step.uniforms.decayLoop.value = visualSettings.decayLoop;
    this.materials.step.uniforms.deathLineagesEnabled.value =
      visualSettings.deathLineagesEnabled;
  }

  step() {
    this.materials.step.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.resources.renderMaterial(this.materials.step, this.targets.writeTarget);
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapStateTargets();
  }
}
