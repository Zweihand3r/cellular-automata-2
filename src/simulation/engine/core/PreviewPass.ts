import { Vector2, type DataTexture, type Texture } from 'three';
import type { BrushMaskData } from '../../brush/brushTypes';
import { brushShapeToUniform, createMaskTexture } from './engineTextures';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';
import type { EngineTargets } from './EngineTargets';
import type { PreviewOverlay } from '../engineTypes';
import {
  equalGridRects,
  intersectGridRect,
  type GridRect,
} from '../../selection/gridSelection';
import { getSelectionResizeHandleGeometry } from '../../selection/selectionResizeHandle';

export class PreviewPass {
  private readonly resources: EngineResources;
  private readonly targets: EngineTargets;
  private readonly materials: EngineMaterials;
  private readonly emptyMaskTexture: DataTexture;
  private previewMaskTexture: DataTexture | null = null;
  private previewMaskTextureKey: string | null = null;
  private selectionBounds: GridRect | null = null;
  private selectionHandleVisible = false;
  private readonly selectionCanvasSize = new Vector2();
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

  /** Draws the whole view with the brush outline; false when hidden. */
  render(sourceTexture: Texture) {
    if (!this.previewOverlay.visible) {
      return false;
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
    return true;
  }

  setSelectionBounds(bounds: GridRect | null) {
    const nextBounds = bounds
      ? intersectGridRect(bounds, this.targets.width, this.targets.height)
      : null;

    if (equalGridRects(this.selectionBounds, nextBounds)) {
      return false;
    }

    this.selectionBounds = nextBounds;
    if (!nextBounds) {
      this.selectionHandleVisible = false;
    }
    return true;
  }

  setSelectionHandleVisible(visible: boolean) {
    const nextVisible = visible && this.selectionBounds !== null;
    if (this.selectionHandleVisible === nextVisible) {
      return false;
    }

    this.selectionHandleVisible = nextVisible;
    return true;
  }

  renderSelection() {
    const bounds = this.selectionBounds;

    if (!bounds) {
      return;
    }

    const uniforms = this.materials.selectionOverlay.uniforms;
    uniforms.selectionMin.value.set(bounds.x, bounds.y);
    uniforms.selectionSize.value.set(bounds.width, bounds.height);
    uniforms.resizeHandleVisible.value = this.selectionHandleVisible;
    this.resources.renderer.getSize(this.selectionCanvasSize);
    const fittedScale = uniforms.fittedScale.value as Vector2;
    const zoom = uniforms.viewportZoom.value as number;
    const handle = getSelectionResizeHandleGeometry(
      bounds.width / this.targets.width * this.selectionCanvasSize.x * fittedScale.x * zoom,
      bounds.height / this.targets.height * this.selectionCanvasSize.y * fittedScale.y * zoom,
    );
    const pixelRatio = this.resources.renderer.getPixelRatio();
    uniforms.resizeHandleSize.value = handle.size * pixelRatio;
    uniforms.resizeHandleInset.value = handle.inset * pixelRatio;
    uniforms.resizeHandleStroke.value = handle.stroke * pixelRatio;
    this.resources.renderOverlayMaterial(this.materials.selectionOverlay);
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
