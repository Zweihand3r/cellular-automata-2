import { Vector2, type IUniform, type Texture } from 'three';
import { areLivingCellColorsVisible } from '../../../visual/livingCellColors';
import { cellSizingModeToUniform } from '../../shaders/cellSizing';
import type { EngineRuleSplitSettings, EngineVisualSettings } from '../engineTypes';

export function createSurfaceHeightUniforms(gridSize: Vector2) {
  return {
    stateTexture: { value: null as Texture | null },
    gridSize: { value: gridSize },
    stateCount: { value: 2 },
    secondaryStateCount: { value: 2 },
    liveCellsVisible: { value: true },
    refractoryLayerEnabled: { value: false },
    trailsLayerEnabled: { value: false },
    secondaryLiveCellsVisible: { value: true },
    secondaryRefractoryLayerEnabled: { value: false },
    secondaryTrailsLayerEnabled: { value: false },
    trailAfterRefractory: { value: false },
    rawStateOutput: { value: false },
    ...Object.fromEntries(['living', 'refractory', 'trails'].flatMap((layer) => [
      [`${layer}HeightMode`, { value: 0 }],
      [`${layer}HeightRange`, { value: new Vector2(0, 1) }],
    ])),
  };
}

export function updateSurfaceHeightUniforms(
  uniforms: Record<string, IUniform>,
  state: Texture,
  visual: EngineVisualSettings,
  split: EngineRuleSplitSettings,
) {
  uniforms.stateTexture.value = state;
  uniforms.stateCount.value = visual.stateCount;
  uniforms.secondaryStateCount.value = split.secondaryRuleMasks.stateCount;
  uniforms.liveCellsVisible.value = areLivingCellColorsVisible({
    ageLayerEnabled: visual.visualLayers.age,
    monoColorEnabled: visual.monoColorEnabled,
  });
  uniforms.refractoryLayerEnabled.value = visual.visualLayers.refractory;
  uniforms.trailsLayerEnabled.value = visual.visualLayers.trails;
  uniforms.secondaryLiveCellsVisible.value = areLivingCellColorsVisible({
    ageLayerEnabled: visual.regionBVisualLayers.age,
    monoColorEnabled: visual.monoColorEnabled,
  });
  uniforms.secondaryRefractoryLayerEnabled.value =
    visual.regionBVisualLayers.refractory;
  uniforms.secondaryTrailsLayerEnabled.value = visual.regionBVisualLayers.trails;
  uniforms.trailAfterRefractory.value = visual.trailOnset === 'after-refractory';
  uniforms.rawStateOutput.value = visual.outputMode === 'state-texture';
  for (const layer of ['living', 'refractory', 'trails'] as const) {
    const profile = visual.surfaceHeights[layer];
    uniforms[`${layer}HeightMode`].value = cellSizingModeToUniform(profile.mode);
    uniforms[`${layer}HeightRange`].value.set(profile.minHeight, profile.maxHeight);
  }
}
