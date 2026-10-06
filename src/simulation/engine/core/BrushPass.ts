import type { DataTexture } from 'three';
import type { BrushStampPayload } from '../../brush/brushTypes';
import { getBrushFragmentShader } from '../../shaders/brushFragment';
import { brushShapeToUniform, createMaskTexture } from './engineTextures';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type {
  BrushStamp,
  EngineRuleSplitSettings,
} from '../engineTypes';
import { usesRegionalRuleStateCount } from '../ruleSplitConfiguration';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';

export class BrushPass {
  private readonly resources: EngineResources;
  private readonly targets: EngineTargets;
  private readonly materials: EngineMaterials;
  private readonly emptyMaskTexture: DataTexture;
  private maskTexture: DataTexture | null = null;
  private maskTextureKey: string | null = null;

  constructor(
    resources: EngineResources,
    targets: EngineTargets,
    materials: EngineMaterials,
    emptyMaskTexture: DataTexture,
  ) {
    this.resources = resources;
    this.targets = targets;
    this.materials = materials;
    this.emptyMaskTexture = emptyMaskTexture;
  }

  setRuleConfiguration(
    stateCount: number,
    ruleSplitSettings: EngineRuleSplitSettings,
  ) {
    const fragmentShader = getBrushFragmentShader(
      usesRegionalRuleStateCount(stateCount, ruleSplitSettings)
        ? getRuleSplitSelectorShaderKind(ruleSplitSettings.selector)
        : 'none',
    );

    if (this.materials.brush.fragmentShader !== fragmentShader) {
      this.materials.brush.fragmentShader = fragmentShader;
      this.materials.brush.needsUpdate = true;
    }

    this.materials.brush.uniforms.stateCount.value = stateCount;
    this.materials.brush.uniforms.secondaryStateCount.value =
      ruleSplitSettings.secondaryRuleMasks.stateCount;
  }

  paintBrush(
    { shape, mask, operation, payload, lineageId, x, y, size }: BrushStamp,
  ) {
    if (size <= 0) {
      return false;
    }

    if ((shape === 'custom' || shape === 'pattern') && !mask) {
      return false;
    }

    if (operation === 'paint' && !payload) {
      return false;
    }

    const brushX = Math.min(this.targets.width - 1, Math.max(0, Math.floor(x)));
    const brushY = Math.min(this.targets.height - 1, Math.max(0, Math.floor(y)));
    const maskTexture = mask ? this.getMaskTexture(mask) : null;

    this.materials.brush.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.materials.brush.uniforms.brushMaskTexture.value =
      maskTexture ?? this.emptyMaskTexture;
    this.materials.brush.uniforms.gridSize.value.set(this.targets.width, this.targets.height);
    this.materials.brush.uniforms.brushCenter.value.set(brushX, brushY);
    this.materials.brush.uniforms.brushMaskSize.value.set(mask?.width ?? 1, mask?.height ?? 1);
    this.materials.brush.uniforms.brushSize.value = Math.max(1, Math.floor(size));
    this.materials.brush.uniforms.brushStampMode.value = stampModeToUniform(
      payload?.mode ?? 'alive',
    );
    this.materials.brush.uniforms.brushStampPhase.value = payload?.phase ?? 0;
    this.materials.brush.uniforms.brushRefractoryState.value =
      payload?.mode === 'refractory' ? payload.refractoryState : 0;
    this.materials.brush.uniforms.lineageId.value = lineageId;
    this.materials.brush.uniforms.brushOperation.value =
      operation === 'erase' ? 0 : 1;
    this.materials.brush.uniforms.brushShape.value = brushShapeToUniform(shape);
    this.materials.brush.uniforms.brushUseMask.value = mask ? 1 : 0;
    this.resources.renderMaterial(this.materials.brush, this.targets.writeTarget);
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapStateTargets();

    return true;
  }

  dispose() {
    this.maskTexture?.dispose();
    this.maskTexture = null;
    this.maskTextureKey = null;
  }

  private getMaskTexture(mask: NonNullable<BrushStamp['mask']>) {
    if (this.maskTexture && this.maskTextureKey === mask.key) {
      return this.maskTexture;
    }

    this.maskTexture?.dispose();
    this.maskTexture = createMaskTexture(mask);
    this.maskTextureKey = mask.key;

    return this.maskTexture;
  }
}

function stampModeToUniform(mode: BrushStampPayload['mode']) {
  switch (mode) {
    case 'trail':
      return 1;
    case 'refractory':
      return 2;
    case 'alive':
    default:
      return 0;
  }
}
