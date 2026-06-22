import type { DataTexture, Texture } from 'three';
import type { BrushMaskData } from '../../brush/brushTypes';
import { brushShapeToUniform, createMaskTexture } from './engineTextures';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type { PreviewOverlay } from '../engineTypes';

export class PreviewPass {
  private readonly resources: EngineResources;
  private readonly targets: EngineTargets;
  private readonly materials: EngineMaterials;
  private readonly emptyMaskTexture: DataTexture;
  private previewMaskTexture: DataTexture | null = null;
  private previewMaskTextureKey: string | null = null;
  private previewOverlay: PreviewOverlay = {
    visible: false,
    shape: 'square',
    x: 0,
    y: 0,
    size: 1,
  };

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

  setPreviewOverlay(previewOverlay: PreviewOverlay) {
    this.previewOverlay = {
      visible: previewOverlay.visible,
      shape: previewOverlay.shape,
      mask: previewOverlay.mask,
      x: Math.min(this.targets.width - 1, Math.max(0, Math.floor(previewOverlay.x))),
      y: Math.min(this.targets.height - 1, Math.max(0, Math.floor(previewOverlay.y))),
      size: Math.max(1, Math.floor(previewOverlay.size)),
    };
    this.setPreviewMaskTexture(previewOverlay.mask ?? null);
  }

  render(sourceTexture: Texture) {
    if (!this.previewOverlay.visible) {
      return;
    }

    this.materials.previewOverlay.uniforms.sourceTexture.value = sourceTexture;
    this.materials.previewOverlay.uniforms.gridSize.value.set(
      this.targets.width,
      this.targets.height,
    );
    this.materials.previewOverlay.uniforms.previewCenter.value.set(
      this.previewOverlay.x,
      this.previewOverlay.y,
    );
    this.materials.previewOverlay.uniforms.previewMaskTexture.value =
      this.previewMaskTexture ?? this.emptyMaskTexture;
    this.materials.previewOverlay.uniforms.previewMaskSize.value.set(
      this.previewOverlay.mask?.width ?? 1,
      this.previewOverlay.mask?.height ?? 1,
    );
    this.materials.previewOverlay.uniforms.previewSize.value = this.previewOverlay.size;
    this.materials.previewOverlay.uniforms.previewShape.value = brushShapeToUniform(
      this.previewOverlay.shape,
    );
    this.materials.previewOverlay.uniforms.previewUseMask.value =
      this.previewOverlay.mask ? 1 : 0;
    this.resources.renderMaterial(this.materials.previewOverlay);
  }

  dispose() {
    this.previewMaskTexture?.dispose();
  }

  private setPreviewMaskTexture(mask: BrushMaskData | null) {
    if (!mask) {
      this.previewMaskTexture?.dispose();
      this.previewMaskTexture = null;
      this.previewMaskTextureKey = null;
      return;
    }

    if (this.previewMaskTextureKey === mask.key) {
      return;
    }

    this.previewMaskTexture?.dispose();
    this.previewMaskTexture = createMaskTexture(mask);
    this.previewMaskTextureKey = mask.key;
  }
}
