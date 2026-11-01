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
  readonly fittedScale = new Vector2(1, 1);
  private zoom = ViewportController.MIN_VIEWPORT_ZOOM;

  get viewportZoom() {
    return this.zoom;
  }

  setFittedScale(scale: Vector2) {
    if (this.fittedScale.equals(scale)) return;
    this.fittedScale.copy(scale);
    this.clampOrigin();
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

    const fittedAnchor = this.getFittedPoint(normalizeViewportPoint(anchor));
    const previousWorldUv = this.fittedToWorldUv(fittedAnchor);

    this.zoom = nextZoom;
    this.origin.copy(
      previousWorldUv.sub(fittedAnchor.multiplyScalar(this.inverseZoom)),
    );
    this.clampOrigin();

    return true;
  }

  panBy(delta: ViewportPoint) {
    if (this.zoom <= ViewportController.MIN_VIEWPORT_ZOOM) {
      return false;
    }

    const previousX = this.origin.x;
    const previousY = this.origin.y;

    this.origin.x -= delta.x / (this.fittedScale.x * this.zoom);
    this.origin.y -= delta.y / (this.fittedScale.y * this.zoom);
    this.clampOrigin();

    return this.origin.x !== previousX || this.origin.y !== previousY;
  }

  getCellFromViewportPoint(
    point: ViewportPoint,
    gridWidth: number,
    gridHeight: number,
    clampToGrid = false,
  ) {
    const worldUv = this.fittedToWorldUv(this.getFittedPoint(point));

    if (!clampToGrid && (worldUv.x < 0 || worldUv.x > 1 || worldUv.y < 0 || worldUv.y > 1)) {
      return null;
    }

    return {
      x: Math.min(gridWidth - 1, Math.max(0, Math.floor(worldUv.x * gridWidth))),
      y: Math.min(gridHeight - 1, Math.max(0, Math.floor(worldUv.y * gridHeight))),
    };
  }

  getViewportPointFromGridPoint(point: GridCell, gridWidth: number, gridHeight: number) {
    return {
      x: (1 - this.fittedScale.x) * 0.5
        + (point.x / gridWidth - this.origin.x) * this.zoom * this.fittedScale.x,
      y: (1 - this.fittedScale.y) * 0.5
        + (point.y / gridHeight - this.origin.y) * this.zoom * this.fittedScale.y,
    };
  }

  syncUniforms(materials: EngineMaterials) {
    for (const material of [
      materials.texture,
      materials.regionOutline,
      materials.previewOverlay,
      materials.selectionOverlay,
      materials.seedPreview,
    ]) {
      material.uniforms.fittedScale.value.copy(this.fittedScale);
      material.uniforms.viewportOrigin.value.copy(this.origin);
      material.uniforms.viewportZoom.value = this.zoom;
    }
  }

  private clampOrigin() {
    const center = (1 - this.inverseZoom) * 0.5;
    // An axis that cannot cover the window stays centered; otherwise pan to its true grid edges.
    const travelX = Math.max(0, 1 - 1 / (this.fittedScale.x * this.zoom)) * 0.5;
    const travelY = Math.max(0, 1 - 1 / (this.fittedScale.y * this.zoom)) * 0.5;
    this.origin.set(
      clamp(this.origin.x, center - travelX, center + travelX),
      clamp(this.origin.y, center - travelY, center + travelY),
    );
  }

  private getFittedPoint(point: ViewportPoint) {
    // Keep CPU picking aligned with shaders/viewportTransform.ts.
    return new Vector2(
      (point.x - 0.5) / this.fittedScale.x + 0.5,
      (point.y - 0.5) / this.fittedScale.y + 0.5,
    );
  }

  private fittedToWorldUv(fittedUv: Vector2) {
    return this.origin.clone().addScaledVector(fittedUv, this.inverseZoom);
  }

  private get inverseZoom() {
    return 1 / this.zoom;
  }
}

function normalizeViewportPoint(point: ViewportPoint) {
  return new Vector2(clamp(point.x, 0, 1), clamp(point.y, 0, 1));
}
