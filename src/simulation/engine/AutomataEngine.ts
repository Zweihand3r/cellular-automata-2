import { DataTexture, type Texture } from 'three';
import { MINIMUM_GRID_CELLS } from '../../constants/defaults';
import type { RuleMasks } from '../rules/lifeLikeRule';
import type { SeedSettings } from '../seeding/seedTypes';
import { BrushPass } from './core/BrushPass';
import { EngineMaterials } from './core/EngineMaterials';
import { EngineResources } from './core/EngineResources';
import { EngineTargets } from './core/EngineTargets';
import { LineageCleanupPass } from './core/LineageCleanupPass';
import { PreviewPass } from './core/PreviewPass';
import { SeedPass } from './core/SeedPass';
import { SimulationPass } from './core/SimulationPass';
import { ViewportController } from './core/ViewportController';
import { createMaskTexture } from './core/engineTextures';
import type {
  AutomataEngineOptions,
  BrushStamp,
  EngineVisualSettings,
  GridMetrics,
  PreviewOverlay,
  ViewportPoint,
} from './engineTypes';
import {
  areColorsEqual,
  createAgeColorUniforms,
  createAgePositionUniforms,
  createEventColorUniforms,
  createLineageColorUniforms,
  createVector,
} from './core/engineUniforms';

export class AutomataEngine {
  private readonly resources: EngineResources;
  private readonly targets = new EngineTargets(MINIMUM_GRID_CELLS, MINIMUM_GRID_CELLS);
  private readonly materials: EngineMaterials;
  private readonly simulationPass: SimulationPass;
  private readonly seedPass: SeedPass;
  private readonly brushPass: BrushPass;
  private readonly lineageCleanupPass: LineageCleanupPass;
  private readonly previewPass: PreviewPass;
  private readonly viewport: ViewportController;
  private readonly emptyMaskTexture: DataTexture;
  private readonly onGridMetricsChange?: (metrics: GridMetrics) => void;
  private readonly onViewportZoomChange?: (viewportZoom: number) => void;
  private readonly cellSize: number;
  private visualSettings: EngineVisualSettings;
  private seedSettings: SeedSettings;
  private selectedLineageId: number;

  constructor({
    canvas,
    cellSize,
    wrapGrid,
    ruleMasks,
    visualSettings,
    seedSettings,
    selectedLineageId,
    onGridMetricsChange,
    onViewportZoomChange,
  }: AutomataEngineOptions) {
    this.cellSize = cellSize;
    this.visualSettings = visualSettings;
    this.seedSettings = seedSettings;
    this.selectedLineageId = selectedLineageId;
    this.onGridMetricsChange = onGridMetricsChange;
    this.onViewportZoomChange = onViewportZoomChange;
    this.viewport = new ViewportController();
    this.emptyMaskTexture = createMaskTexture({
      width: 1,
      height: 1,
      data: new Uint8Array([0]),
      key: 'empty',
    });
    this.materials = new EngineMaterials({
      targets: this.targets,
      emptyMaskTexture: this.emptyMaskTexture,
      wrapGrid,
      ruleMasks,
      visualSettings,
      viewportOrigin: this.viewport.origin,
      viewportZoom: this.viewport.viewportZoom,
    });
    this.resources = new EngineResources(canvas, this.materials.display);
    this.simulationPass = new SimulationPass(this.resources, this.targets, this.materials);
    this.seedPass = new SeedPass(this.resources, this.targets, this.materials, this.cellSize);
    this.brushPass = new BrushPass(
      this.resources,
      this.targets,
      this.materials,
      this.emptyMaskTexture,
    );
    this.lineageCleanupPass = new LineageCleanupPass(
      this.resources,
      this.targets,
      this.materials,
    );
    this.previewPass = new PreviewPass(
      this.resources,
      this.targets,
      this.materials,
      this.emptyMaskTexture,
    );
    this.applySeed(this.seedSettings);
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) {
      return;
    }

    this.resources.setSize(width, height);

    const nextWidth = Math.max(MINIMUM_GRID_CELLS, Math.ceil(width / this.cellSize));
    const nextHeight = Math.max(MINIMUM_GRID_CELLS, Math.ceil(height / this.cellSize));

    if (nextWidth !== this.targets.width || nextHeight !== this.targets.height) {
      this.resizeGrid(nextWidth, nextHeight);
      return;
    }

    this.render();
  }

  setWrapGrid(wrapGrid: boolean) {
    this.simulationPass.setWrapGrid(wrapGrid);
    this.materials.display.uniforms.wrapGrid.value = wrapGrid;
    this.materials.glow.uniforms.wrapGrid.value = wrapGrid;
    this.render();
  }

  setRuleMasks(ruleMasks: RuleMasks) {
    this.simulationPass.setRuleMasks(ruleMasks);
  }

  setVisualSettings(visualSettings: EngineVisualSettings) {
    this.visualSettings = visualSettings;
    this.simulationPass.setVisualSettings(visualSettings);
    this.materials.display.uniforms.visualMode.value = visualSettings.visualMode;
    this.materials.display.uniforms.lineageColorEnabled.value =
      visualSettings.lineageColorEnabled;
    this.materials.display.uniforms.lineageMixAmount.value = visualSettings.lineageMixAmount;
    this.materials.display.uniforms.backgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.materials.display.uniforms.lineageColors.value = createLineageColorUniforms(
      visualSettings.lineageColors,
    );
    this.materials.display.uniforms.decayAliveColor.value.copy(
      createVector(visualSettings.decayAliveColor),
    );
    this.materials.display.uniforms.eventColors.value = createEventColorUniforms(
      visualSettings.eventGradient,
    );
    this.materials.display.uniforms.monoColor.value.copy(createVector(visualSettings.monoColor));
    this.materials.display.uniforms.neighborAliveColor.value.copy(
      createVector(visualSettings.neighborAliveColor),
    );
    this.materials.display.uniforms.neighborCountTarget.value =
      visualSettings.neighborCountTarget;
    this.materials.display.uniforms.ageColors.value = createAgeColorUniforms(
      visualSettings.ageGradient,
    );
    this.materials.display.uniforms.agePositions.value = createAgePositionUniforms(
      visualSettings.ageGradient,
    );
    this.materials.display.uniforms.ageStopCount.value =
      visualSettings.ageGradient.colors.length;
    this.materials.display.uniforms.neighborColors.value = createAgeColorUniforms(
      visualSettings.neighborGradient,
    );
    this.materials.display.uniforms.neighborPositions.value = createAgePositionUniforms(
      visualSettings.neighborGradient,
    );
    this.materials.display.uniforms.neighborStopCount.value =
      visualSettings.neighborGradient.colors.length;
    this.materials.display.uniforms.decayColors.value = createAgeColorUniforms(
      visualSettings.decayGradient,
    );
    this.materials.display.uniforms.decayPositions.value = createAgePositionUniforms(
      visualSettings.decayGradient,
    );
    this.materials.display.uniforms.decayStopCount.value =
      visualSettings.decayGradient.colors.length;
    this.materials.glow.uniforms.backgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.materials.glow.uniforms.glowRadius.value = visualSettings.experimentalGlowRadius;
    this.materials.trail.uniforms.trailAmount.value = visualSettings.trailAmount;

    if (
      !areColorsEqual(
        this.materials.trail.uniforms.backgroundColor.value,
        visualSettings.backgroundColor,
      )
    ) {
      this.targets.clearTrailTargets(this.resources, visualSettings.backgroundColor);
    }

    this.materials.trail.uniforms.backgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.render();
  }

  setSelectedLineageId(selectedLineageId: number) {
    this.selectedLineageId = selectedLineageId;
  }

  applySeed(
    seedSettings = this.seedSettings,
    selectedLineageId = this.selectedLineageId,
  ) {
    this.seedSettings = seedSettings;
    this.selectedLineageId = selectedLineageId;
    this.seedPass.applySeed(
      this.seedSettings,
      this.visualSettings,
      this.selectedLineageId,
    );
    this.targets.clearTrailTargets(this.resources, this.visualSettings.backgroundColor);
    this.render();
  }

  paintBrush(brushStamp: BrushStamp) {
    if (this.brushPass.paintBrush(brushStamp, this.visualSettings)) {
      this.render();
    }
  }

  removeLineage(lineageId: number) {
    this.lineageCleanupPass.removeLineage(lineageId);
    this.targets.clearTrailTargets(this.resources, this.visualSettings.backgroundColor);
    this.render();
  }

  setPreviewOverlay(previewOverlay: PreviewOverlay) {
    this.previewPass.setPreviewOverlay(previewOverlay);
    this.render();
  }

  zoomViewportAt(point: ViewportPoint, direction: number) {
    if (this.viewport.zoomAt(point, direction)) {
      this.viewport.syncUniforms(this.materials);
      this.onViewportZoomChange?.(this.viewport.viewportZoom);
      this.render();
    }
  }

  setViewportZoom(viewportZoom: number, anchor: ViewportPoint = { x: 0.5, y: 0.5 }) {
    if (this.viewport.setZoom(viewportZoom, anchor)) {
      this.viewport.syncUniforms(this.materials);
      this.onViewportZoomChange?.(this.viewport.viewportZoom);
      this.render();
    }
  }

  panViewportBy(delta: ViewportPoint) {
    if (this.viewport.panBy(delta)) {
      this.viewport.syncUniforms(this.materials);
      this.render();
    }
  }

  getCellFromViewportPoint(point: ViewportPoint) {
    return this.viewport.getCellFromViewportPoint(
      point,
      this.targets.width,
      this.targets.height,
    );
  }

  clear() {
    this.targets.clearStateTarget(this.resources, this.targets.readTarget);
    this.targets.clearStateTarget(this.resources, this.targets.writeTarget);
    this.targets.clearTrailTargets(this.resources, this.visualSettings.backgroundColor);
    this.render();
  }

  step() {
    this.simulationPass.step();
    this.render();
  }

  render() {
    this.renderDisplayTarget();
    const outputTexture = this.renderOutputTexture();

    this.renderViewportTexture(outputTexture);
    this.previewPass.render(outputTexture);
  }

  dispose() {
    this.targets.dispose();
    this.materials.dispose();
    this.emptyMaskTexture.dispose();
    this.previewPass.dispose();
    this.resources.dispose();
  }

  getGridMetrics() {
    return {
      columns: this.targets.width,
      rows: this.targets.height,
      cellSize: this.cellSize,
    };
  }

  private renderDisplayTarget() {
    this.materials.display.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.materials.display.uniforms.previousStateTexture.value =
      this.targets.writeTarget.texture;
    this.resources.renderMaterial(this.materials.display, this.targets.displayTarget);
  }

  private renderTrailTarget() {
    this.materials.trail.uniforms.currentTexture.value = this.targets.displayTarget.texture;
    this.materials.trail.uniforms.previousTrailTexture.value =
      this.targets.trailReadTarget.texture;
    this.materials.trail.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.resources.renderMaterial(this.materials.trail, this.targets.trailWriteTarget);
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapTrailTargets();
  }

  private renderOutputTexture(): Texture {
    if (this.visualSettings.experimentalGlowEnabled) {
      this.renderGlowTarget();
      return this.targets.effectTarget.texture;
    }

    if (this.visualSettings.trailAmount <= 0) {
      return this.targets.displayTarget.texture;
    }

    this.renderTrailTarget();
    return this.targets.trailReadTarget.texture;
  }

  private renderGlowTarget() {
    this.materials.glow.uniforms.baseTexture.value = this.targets.displayTarget.texture;
    this.materials.glow.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.resources.renderMaterial(this.materials.glow, this.targets.effectTarget);
  }

  private renderViewportTexture(sourceTexture: Texture) {
    this.materials.texture.uniforms.sourceTexture.value = sourceTexture;
    this.viewport.syncUniforms(this.materials);
    this.resources.renderMaterial(this.materials.texture);
  }

  private resizeGrid(width: number, height: number) {
    this.targets.resize(width, height);
    this.materials.setGridSize(width, height);
    this.viewport.clampOrigin();
    this.viewport.syncUniforms(this.materials);
    this.emitGridMetrics();
    this.applySeed(this.seedSettings);
  }

  private emitGridMetrics() {
    this.onGridMetricsChange?.(this.getGridMetrics());
  }
}
