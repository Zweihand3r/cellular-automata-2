import { Vector2, type ShaderMaterial } from 'three';
import {
  getRuleSplitLineNormal,
  RULE_SPLIT_RING_SHAPES,
  type RuleSplitSelector,
} from '../../rules/ruleSplit';

type RuleSplitUniformOwner = Pick<ShaderMaterial, 'uniforms'>;

export function createRuleSplitSelectorMaterialUniforms(
  selector: RuleSplitSelector,
) {
  const uniforms = {
    ruleSplitAspectEqual: { value: 1 },
    ruleSplitBandWidth: { value: 0.25 },
    ruleSplitCenter: { value: new Vector2(0.5, 0.5) },
    ruleSplitInverted: { value: 0 },
    ruleSplitLineNormal: { value: new Vector2(1, 0) },
    ruleSplitLinePosition: { value: 0 },
    ruleSplitCrackIrregularity: { value: 0.8 },
    ruleSplitCrackThickness: { value: 0.1 },
    ruleSplitMarbleWarp: { value: 0.65 },
    ruleSplitOrganicDensity: { value: 0.5 },
    ruleSplitOrganicDetail: { value: 0.5 },
    ruleSplitOrganicScale: { value: 0.25 },
    ruleSplitOrganicSeed: { value: 1 },
    ruleSplitPatternCount: { value: 8 },
    ruleSplitPatternSpacing: { value: 0.15 },
    ruleSplitRingShape: { value: 0 },
    ruleSplitPatternThickness: { value: 0.5 },
    ruleSplitPhase: { value: 0 },
    ruleSplitRotation: { value: 0 },
    ruleSplitSize: { value: new Vector2(0.5, 0.5) },
    ruleSplitSpiralTwist: { value: 0 },
    ruleSplitWaveAmplitude: { value: 0.2 },
    ruleSplitWaveLength: { value: 0.35 },
    ruleSplitWaveUnevenness: { value: 0 },
  };

  applyRuleSplitSelectorUniforms({ uniforms }, selector);

  return uniforms;
}

export function applyRuleSplitSelectorUniforms(
  material: RuleSplitUniformOwner,
  selector: RuleSplitSelector,
) {
  material.uniforms.ruleSplitInverted.value = selector.inverted ? 1 : 0;

  switch (selector.layout) {
    case 'line':
    case 'band':
    case 'wave': {
      const [normalX, normalY] = getRuleSplitLineNormal(selector);

      material.uniforms.ruleSplitLineNormal.value.set(normalX, normalY);
      material.uniforms.ruleSplitLinePosition.value = selector.position;

      if (selector.layout === 'band') {
        material.uniforms.ruleSplitBandWidth.value = selector.width;
      }

      if (selector.layout === 'wave') {
        material.uniforms.ruleSplitAspectEqual.value =
          selector.aspect === 'equal' ? 1 : 0;
        material.uniforms.ruleSplitPhase.value = selector.phaseDegrees / 360;
        material.uniforms.ruleSplitWaveAmplitude.value = selector.amplitude;
        material.uniforms.ruleSplitWaveLength.value = selector.wavelength;
        material.uniforms.ruleSplitWaveUnevenness.value = selector.unevenness;
      }

      return;
    }
    case 'ellipse':
    case 'rectangle':
    case 'diamond':
      material.uniforms.ruleSplitCenter.value.set(
        selector.centerX,
        selector.centerY,
      );
      material.uniforms.ruleSplitSize.value.set(
        selector.width,
        selector.height,
      );
      return;
    case 'rings':
      material.uniforms.ruleSplitAspectEqual.value =
        selector.aspect === 'equal' ? 1 : 0;
      material.uniforms.ruleSplitCenter.value.set(
        selector.centerX,
        selector.centerY,
      );
      material.uniforms.ruleSplitPatternSpacing.value = selector.spacing;
      material.uniforms.ruleSplitPatternThickness.value = selector.thickness;
      material.uniforms.ruleSplitPhase.value = selector.phaseDegrees / 360;
      material.uniforms.ruleSplitRingShape.value =
        RULE_SPLIT_RING_SHAPES.indexOf(selector.shape);
      return;
    case 'bands': {
      const [normalX, normalY] = getRuleSplitLineNormal(selector);

      material.uniforms.ruleSplitAspectEqual.value =
        selector.aspect === 'equal' ? 1 : 0;
      material.uniforms.ruleSplitCenter.value.set(
        selector.centerX,
        selector.centerY,
      );
      // cos(90°) is not exactly 0 in floating point; zero such residue so
      // axis-aligned bands measure mirrored cells exactly alike.
      material.uniforms.ruleSplitLineNormal.value.set(
        Math.abs(normalX) < 1e-9 ? 0 : normalX,
        Math.abs(normalY) < 1e-9 ? 0 : normalY,
      );
      material.uniforms.ruleSplitPatternSpacing.value = selector.spacing;
      material.uniforms.ruleSplitPatternThickness.value = selector.thickness;
      material.uniforms.ruleSplitPhase.value = selector.phaseDegrees / 360;
      return;
    }
    case 'spokes':
      material.uniforms.ruleSplitAspectEqual.value =
        selector.aspect === 'equal' ? 1 : 0;
      material.uniforms.ruleSplitCenter.value.set(
        selector.centerX,
        selector.centerY,
      );
      material.uniforms.ruleSplitPatternCount.value = selector.count;
      material.uniforms.ruleSplitPatternThickness.value = selector.thickness;
      material.uniforms.ruleSplitRotation.value =
        selector.rotationDegrees / 360;
      material.uniforms.ruleSplitSpiralTwist.value = selector.twist;
      return;
    case 'clustered-noise':
    case 'marble':
      material.uniforms.ruleSplitAspectEqual.value =
        selector.aspect === 'equal' ? 1 : 0;
      material.uniforms.ruleSplitOrganicDensity.value = selector.density;
      material.uniforms.ruleSplitOrganicScale.value = selector.scale;
      material.uniforms.ruleSplitOrganicSeed.value = selector.seedValue;

      material.uniforms.ruleSplitOrganicDetail.value = selector.detail;

      if (selector.layout === 'marble') {
        material.uniforms.ruleSplitMarbleWarp.value = selector.warp;
      }

      return;
    case 'cracks':
      material.uniforms.ruleSplitAspectEqual.value =
        selector.aspect === 'equal' ? 1 : 0;
      material.uniforms.ruleSplitOrganicScale.value = selector.scale;
      material.uniforms.ruleSplitOrganicSeed.value = selector.seedValue;
      material.uniforms.ruleSplitCrackIrregularity.value =
        selector.irregularity;
      material.uniforms.ruleSplitCrackThickness.value = selector.thickness;
      return;
    default:
      return unreachableSelector(selector);
  }
}

function unreachableSelector(selector: never): never {
  throw new Error(
    `Unsupported rule split selector: ${JSON.stringify(selector)}`,
  );
}
