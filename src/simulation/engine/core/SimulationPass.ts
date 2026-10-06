import type {
  NeighborhoodRuleMasks,
  RuleNeighborhoodId,
} from '../../rules/ruleNeighborhood';
import {
  getRuleStepFragmentShader,
  getSplitRuleStepFragmentShader,
} from '../../shaders/rules';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type {
  EngineRuleSplitSettings,
  EngineVisualSettings,
} from '../engineTypes';
import type {
  LineageEncoding,
  LineageRuleStrategy,
} from '../../lineageEncoding';
import {
  getRuleSplitSelectorShaderKind,
  type RuleSplitSelectorShaderKind,
} from '../../shaders/ruleSplitSelector';

export class SimulationPass {
  private readonly resources: EngineResources;
  private readonly targets: EngineTargets;
  private readonly materials: EngineMaterials;
  private lineageEncoding: LineageEncoding = 'indexed';
  private lineageRuleStrategy: LineageRuleStrategy = 'none';
  private neighborhoodId: RuleNeighborhoodId;
  private ruleSplitEnabled: boolean;
  private regionSelectorKind: RuleSplitSelectorShaderKind;

  constructor(
    resources: EngineResources,
    targets: EngineTargets,
    materials: EngineMaterials,
    neighborhoodId: RuleNeighborhoodId,
    ruleSplitSettings: EngineRuleSplitSettings,
  ) {
    this.resources = resources;
    this.targets = targets;
    this.materials = materials;
    this.neighborhoodId = neighborhoodId;
    this.ruleSplitEnabled = ruleSplitSettings.enabled;
    this.regionSelectorKind = getRuleSplitSelectorShaderKind(
      ruleSplitSettings.selector,
    );
    this.setRuleSplitSettings(ruleSplitSettings);
  }

  setWrapGrid(wrapGrid: boolean) {
    this.materials.step.uniforms.wrapGrid.value = wrapGrid;
  }

  setRuleMasks(ruleMasks: NeighborhoodRuleMasks) {
    this.neighborhoodId = ruleMasks.neighborhoodId;
    this.syncFragmentShader();
    this.materials.step.uniforms.birthMask.value = ruleMasks.birth;
    this.materials.step.uniforms.customNeighborhoodMask.value =
      ruleMasks.customNeighborhoodMask;
    this.materials.step.uniforms.stateCount.value = ruleMasks.stateCount;
    this.materials.step.uniforms.survivalMask.value = ruleMasks.survival;
  }

  setRuleSplitSettings(settings: EngineRuleSplitSettings) {
    this.ruleSplitEnabled = settings.enabled;
    this.regionSelectorKind = getRuleSplitSelectorShaderKind(settings.selector);
    this.materials.step.uniforms.secondaryBirthMask.value =
      settings.secondaryRuleMasks.birth;
    this.materials.step.uniforms.secondarySurvivalMask.value =
      settings.secondaryRuleMasks.survival;
    this.materials.step.uniforms.secondaryStateCount.value =
      settings.secondaryRuleMasks.stateCount;
    this.materials.step.uniforms.ruleSplitBoundary.value =
      settings.boundary === 'isolated' ? 1 : 0;
    this.syncFragmentShader();
  }

  setSelectedLineageId(selectedLineageId: number) {
    this.materials.step.uniforms.selectedLineageId.value = selectedLineageId;
  }

  setLineageConfiguration(
    lineageEncoding: LineageEncoding,
    lineageRuleStrategy: LineageRuleStrategy,
  ) {
    this.lineageEncoding = lineageEncoding;
    this.lineageRuleStrategy = lineageRuleStrategy;
    this.syncFragmentShader();
  }

  setVisualSettings(visualSettings: EngineVisualSettings) {
    this.materials.step.uniforms.ageStep.value = visualSettings.ageGradient.ageStep;
    this.materials.step.uniforms.ageLoop.value = visualSettings.ageLoop;
    this.materials.step.uniforms.trailStep.value = visualSettings.trailGradient.ageStep;
    this.materials.step.uniforms.trailLoop.value = visualSettings.trailLoop;
    this.materials.step.uniforms.trailAfterRefractory.value =
      visualSettings.trailOnset === 'after-refractory';
    this.materials.step.uniforms.deathLineagesEnabled.value =
      visualSettings.deathLineagesEnabled;
  }

  step() {
    this.materials.step.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.resources.renderMaterial(this.materials.step, this.targets.writeTarget);
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapStateTargets();
  }

  private syncFragmentShader() {
    const shaderOptions = {
      lineageEncoding: this.lineageEncoding,
      lineageRuleStrategy: this.lineageRuleStrategy,
      neighborhoodId: this.neighborhoodId,
    };
    const fragmentShader = this.ruleSplitEnabled
      ? getSplitRuleStepFragmentShader({
          ...shaderOptions,
          regionSelectorKind: this.regionSelectorKind,
        })
      : getRuleStepFragmentShader(shaderOptions);

    if (this.materials.step.fragmentShader === fragmentShader) {
      return;
    }

    this.materials.step.fragmentShader = fragmentShader;
    this.materials.step.needsUpdate = true;
  }
}
