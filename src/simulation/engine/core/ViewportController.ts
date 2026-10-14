import { Vector2 } from 'three';
import { clamp } from '../../../utilities/numberUtils';
import type { EngineMaterials } from './EngineMaterials';
import type { ViewportPoint } from '../engineTypes';
import type { GridCell } from '../../selection/gridSelection';

export class ViewportController {
  private static readonly MIN_VIEWPORT_ZOOM = 1;
  private static readonly MAX_VIEWPORT_ZOOM = 24;
  private static readonly VIEWPORT_ZOOM_STEP = 1.14;
  readonly origin = new Vector2(0, 0);
  private zoom = ViewportController.MIN_VIEWPORT_ZOOM;

  get viewportZoom() {
    return this.zoom;
  }

  zoomAt(point: ViewportPoint, direction: number) {
    if (direction === 0) {
      return false;
    }

    const zoomFactor = direction > 0
      ? ViewportController.VIEWPORT_ZOOM_STEP
      : 1 / ViewportController.VIEWPORT_ZOOM_STEP;
    const nextZoom = clamp(
      this.zoom * zoomFactor,
      ViewportController.MIN_VIEWPORT_ZOOM,
      ViewportController.MAX_VIEWPORT_ZOOM,
    );

    return this.setZoom(nextZoom, point);
  }

  setZoom(viewportZoom: number, anchor: ViewportPoint = { x: 0.5, y: 0.5 }) {
    const nextZoom = clamp(
      viewportZoom,
      ViewportController.MIN_VIEWPORT_ZOOM,
      ViewportController.MAX_VIEWPORT_ZOOM,
    );

    if (nextZoom === this.zoom) {
      return false;
    }

    const screenUv = normalizeViewportPoint(anchor);
    const previousWorldUv = this.screenToWorldUv(screenUv);

    this.zoom = nextZoom;
    this.origin.copy(
      previousWorldUv.sub(screenUv.clone().multiplyScalar(this.visibleViewportSize)),
    );
    this.clampOrigin();

    return true;
  }

  panBy(delta: ViewportPoint) {
    if (this.zoom <= ViewportController.MIN_VIEWPORT_ZOOM) {
      return false;
    }

    const visibleSize = this.visibleViewportSize;

    this.origin.x -= delta.x * visibleSize;
    this.origin.y -= delta.y * visibleSize;
    this.clampOrigin();

    return true;
  }

  getCellFromViewportPoint(point: ViewportPoint, gridWidth: number, gridHeight: number) {
    const worldUv = this.screenToWorldUv(normalizeViewportPoint(point));

    if (worldUv.x < 0 || worldUv.x > 1 || worldUv.y < 0 || worldUv.y > 1) {
      return null;
    }

    return {
      x: Math.min(gridWidth - 1, Math.max(0, Math.floor(worldUv.x * gridWidth))),
      y: Math.min(gridHeight - 1, Math.max(0, Math.floor(worldUv.y * gridHeight))),
    };
  }

  getViewportPointFromGridPoint(point: GridCell, gridWidth: number, gridHeight: number) {
    return {
      x: (point.x / gridWidth - this.origin.x) * this.zoom,
      y: (point.y / gridHeight - this.origin.y) * this.zoom,
    };
  }

  syncUniforms(materials: EngineMaterials) {
    materials.texture.uniforms.viewportOrigin.value.copy(this.origin);
    materials.texture.uniforms.viewportZoom.value = this.zoom;
    materials.regionOutline.uniforms.viewportOrigin.value.copy(this.origin);
    materials.regionOutline.uniforms.viewportZoom.value = this.zoom;
    materials.previewOverlay.uniforms.viewportOrigin.value.copy(this.origin);
    materials.previewOverlay.uniforms.viewportZoom.value = this.zoom;
    materials.selectionOverlay.uniforms.viewportOrigin.value.copy(this.origin);
    materials.selectionOverlay.uniforms.viewportZoom.value = this.zoom;
    materials.seedPreview.uniforms.viewportOrigin.value.copy(this.origin);
    materials.seedPreview.uniforms.viewportZoom.value = this.zoom;
  }

  clampOrigin() {
    const maxOrigin = 1 - this.visibleViewportSize;

    this.origin.set(
      clamp(this.origin.x, 0, maxOrigin),
      clamp(this.origin.y, 0, maxOrigin),
    );
  }

  private screenToWorldUv(screenUv: Vector2) {
    return this.origin.clone().add(
      screenUv.clone().multiplyScalar(this.visibleViewportSize),
    );
  }

  private get visibleViewportSize() {
    return 1 / this.zoom;
  }
}

function normalizeViewportPoint(point: ViewportPoint) {
  return new Vector2(clamp(point.x, 0, 1), clamp(point.y, 0, 1));
}
