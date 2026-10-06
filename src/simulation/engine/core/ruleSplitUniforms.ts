import { Vector2, type ShaderMaterial } from 'three';
import {
  getRuleSplitLineNormal,
  type RuleSplitSelector,
} from '../../rules/ruleSplit';

type RuleSplitUniformOwner = Pick<ShaderMaterial, 'uniforms'>;

export function createRuleSplitSelectorMaterialUniforms(
  selector: RuleSplitSelector,
) {
  const uniforms = {
    ruleSplitBandWidth: { value: 0.25 },
    ruleSplitCenter: { value: new Vector2(0.5, 0.5) },
    ruleSplitInverted: { value: 0 },
    ruleSplitLineNormal: { value: new Vector2(1, 0) },
    ruleSplitLinePosition: { value: 0 },
    ruleSplitSize: { value: new Vector2(0.5, 0.5) },
  };

  applyRuleSplitSelectorUniforms({ uniforms }, selector);

  return uniforms;
}

export function applyRuleSplitSelectorUniforms(
  material: RuleSplitUniformOwner,
  selector: RuleSplitSelector,
) {
  material.uniforms.ruleSplitInverted.value = selector.inverted ? 1 : 0;

  if (selector.shape === 'line' || selector.shape === 'band') {
    const [normalX, normalY] = getRuleSplitLineNormal(selector);

    material.uniforms.ruleSplitLineNormal.value.set(normalX, normalY);
    material.uniforms.ruleSplitLinePosition.value = selector.position;

    if (selector.shape === 'band') {
      material.uniforms.ruleSplitBandWidth.value = selector.width;
    }

    return;
  }

  material.uniforms.ruleSplitCenter.value.set(
    selector.centerX,
    selector.centerY,
  );
  material.uniforms.ruleSplitSize.value.set(
    selector.width,
    selector.height,
  );
}
