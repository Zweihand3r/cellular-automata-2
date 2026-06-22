import type { DataTexture } from 'three';
import { brushShapeToUniform, createMaskTexture } from './engineTextures';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type { BrushStamp, EngineVisualSettings } from '../engineTypes';

export class BrushPass {
  private readonly resources: EngineResources;
  private readonly targets: EngineTargets;
  private readonly materials: EngineMaterials;
  private readonly emptyMaskTexture: DataTexture;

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

  paintBrush(
    { shape, mask, mode, lineageId, x, y, size }: BrushStamp,
    visualSettings: EngineVisualSettings,
  ) {
    if (size <= 0) {
      return false;
    }

    if (shape === 'custom' && !mask) {
      return false;
    }

    const brushX = Math.min(this.targets.width - 1, Math.max(0, Math.floor(x)));
    const brushY = Math.min(this.targets.height - 1, Math.max(0, Math.floor(y)));
    const maskTexture = mask ? createMaskTexture(mask) : null;

    this.materials.brush.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.materials.brush.uniforms.brushMaskTexture.value =
      maskTexture ?? this.emptyMaskTexture;
    this.materials.brush.uniforms.gridSize.value.set(this.targets.width, this.targets.height);
    this.materials.brush.uniforms.brushCenter.value.set(brushX, brushY);
    this.materials.brush.uniforms.brushMaskSize.value.set(mask?.width ?? 1, mask?.height ?? 1);
    this.materials.brush.uniforms.brushSize.value = Math.max(1, Math.floor(size));
    this.materials.brush.uniforms.agePhase.value = visualSettings.ageGradient.ageStep;
    this.materials.brush.uniforms.lineageId.value = lineageId;
    this.materials.brush.uniforms.brushMode.value = mode === 'erase' ? 0 : 1;
    this.materials.brush.uniforms.brushShape.value = brushShapeToUniform(shape);
    this.materials.brush.uniforms.brushUseMask.value = mask ? 1 : 0;
    this.resources.renderMaterial(this.materials.brush, this.targets.writeTarget);
    this.resources.renderer.setRenderTarget(null);
    maskTexture?.dispose();
    this.targets.swapStateTargets();

    return true;
  }
}
