import { DataTexture, Vector2, type Texture } from 'three';
import type { DisplayMode } from '../../constants/displayModes';
import type { CameraNavigationSettings } from '../../constants/camera';
import { MINIMUM_GRID_CELLS } from '../../constants/defaults';
import { clampInteger } from '../../utilities/numberUtils';
import { areLivingCellColorsVisible } from '../../visual/livingCellColors';
import type { CanvasTransformType } from '../canvasTransforms';
import {
  HUE_SATURATION_NEUTRAL_LINEAGE_BYTE,
  type LineageEncoding,
  type LineageMutation,
  resolveLineageDisplayStrategy,
  resolveLineageRuleStrategy,
} from '../lineageEncoding';
import type { NeighborhoodRuleMasks } from '../rules/ruleNeighborhood';
import type { SeedSource } from '../seeding/seedTypes';
import {
  intersectGridRect,
  type GridCell,
  type GridRect,
  type GridStateRegion,
} from '../selection/gridSelection';
import { getSeedSourceLineageEncoding } from '../seeding/seedLineages';
import { getDisplayFragmentShader } from '../shaders/displayFragment';
import {
  cellShapeToUniform,
  cellSizingModeToUniform,
} from '../shaders/cellSizing';
import { BrushPass } from './core/BrushPass';
import { EngineMaterials } from './core/EngineMaterials';
import { EngineResources } from './core/EngineResources';
import { EngineTargets } from './core/EngineTargets';
import { GridMutationPass } from './core/GridMutationPass';
import { LineageMutationPass } from './core/LineageMutationPass';
import { PreviewPass } from './core/PreviewPass';
import { RegionOutlinePass } from './core/RegionOutlinePass';
import { SeedPass } from './core/SeedPass';
import { SeedPreviewPass } from './core/SeedPreviewPass';
import { SimulationPass } from './core/SimulationPass';
import { StateCountMutationPass } from './core/StateCountMutationPass';
import { ViewportController } from './core/ViewportController';
import { createMaskTexture } from './core/engineTextures';
import type {
  AutomataEngineOptions,
  BrushStamp,
  EngineRegionOverlaySettings,
  EngineRuleSplitSettings,
  EngineVisualSettings,
  GridMetrics,
  GridResolutionSettings,
  PlanetViewSettings,
  PreviewOverlay,
  SeedPreviewOverlay,
  ViewportPoint,
} from './engineTypes';
import {
  getRegionalRuleStateCountSelectorKind,
  usesRegionalRuleStateCount,
} from './ruleSplitConfiguration';
import {
  areColorsEqual,
  createGradientColorUniforms,
  createGradientPositionUniforms,
  createLineageColorUniforms,
  createVector,
} from './core/engineUniforms';
import type { ImageExportSettings } from '../../constants/imageExport';
import { captureCanvasImage } from '../export/canvasImage';
import { captureSelectionImage } from '../export/selectionImage';

export class AutomataEngine {
  private readonly resources: EngineResources;
  private readonly targets = new EngineTargets(MINIMUM_GRID_CELLS, MINIMUM_GRID_CELLS);
  private readonly materials: EngineMaterials;
  private readonly simulationPass: SimulationPass;
  private readonly stateCountMutationPass: StateCountMutationPass;
  private readonly seedPass: SeedPass;
  private readonly brushPass: BrushPass;
  private readonly gridMutationPass: GridMutationPass;
  private readonly lineageMutationPass: LineageMutationPass;
  private readonly previewPass: PreviewPass;
  private readonly seedPreviewPass: SeedPreviewPass;
  private readonly regionOutlinePass: RegionOutlinePass;
  private readonly viewport: ViewportController;
  private readonly emptyMaskTexture: DataTexture;
  private readonly onGridMetricsChange?: (metrics: GridMetrics) => void;
  private readonly onViewportZoomChange?: (viewportZoom: number) => void;
  private readonly cellSize: number;
  private readonly gridResolution: GridResolutionSettings;
  private displayMode: DisplayMode;
  private canvasWidth = 0;
  private canvasHeight = 0;
  private planetViewSettings: PlanetViewSettings;
  private visualSettings: EngineVisualSettings;
  private seedSource: SeedSource;
  private selectedLineageId: number;
  private lineageEncoding: LineageEncoding = 'indexed';
  private stateCount: number;
  private ruleSplitSettings: EngineRuleSplitSettings;
  private regionOverlaySettings: EngineRegionOverlaySettings;
  private latestOutputTexture: Texture | null = null;
  private persistenceWasEnabled = false;
  private spatialRenderPending = false;

  constructor({
    canvas,
    cellSize,
    gridResolution,
    displayMode,
    cameraNavigation,
    planetViewSettings,
    wrapGrid,
    ruleMasks,
    ruleSplitSettings,
    regionOverlaySettings,
    visualSettings,
    seedSource,
    selectedLineageId,
    onGridMetricsChange,
    onViewportZoomChange,
  }: AutomataEngineOptions) {
    this.cellSize = cellSize;
    this.gridResolution = gridResolution;
    this.displayMode = displayMode;
    this.planetViewSettings = planetViewSettings;
    this.visualSettings = visualSettings;
    this.seedSource = seedSource;
    this.selectedLineageId = selectedLineageId;
    this.stateCount = ruleMasks.stateCount;
    this.ruleSplitSettings = ruleSplitSettings;
    this.regionOverlaySettings = regionOverlaySettings;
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
      displayMode,
      targets: this.targets,
      emptyMaskTexture: this.emptyMaskTexture,
      wrapGrid,
      ruleMasks,
      ruleSplitSettings,
      regionOverlaySettings,
      visualSettings,
      viewportOrigin: this.viewport.origin,
      viewportZoom: this.viewport.viewportZoom,
    });
    this.resources = new EngineResources(
      canvas,
      this.materials.display,
      planetViewSettings,
      displayMode,
      cameraNavigation,
    );
    this.simulationPass = new SimulationPass(
      this.resources,
      this.targets,
      this.materials,
      ruleMasks.neighborhoodId,
      ruleSplitSettings,
    );
    this.simulationPass.setSelectedLineageId(this.selectedLineageId);
    this.stateCountMutationPass = new StateCountMutationPass(
      this.resources,
      this.targets,
      this.materials,
    );
    this.stateCountMutationPass.setRuleConfiguration(
      this.stateCount,
      this.ruleSplitSettings,
    );
    this.seedPass = new SeedPass(this.resources, this.targets, this.materials, this.cellSize);
    this.brushPass = new BrushPass(
      this.resources,
      this.targets,
      this.materials,
      this.emptyMaskTexture,
    );
    this.brushPass.setRuleConfiguration(
      this.stateCount,
      this.ruleSplitSettings,
    );
    this.gridMutationPass = new GridMutationPass(
      this.resources,
      this.targets,
      this.materials,
    );
    this.lineageMutationPass = new LineageMutationPass(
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
    this.seedPreviewPass = new SeedPreviewPass(
      this.resources,
      this.targets,
      this.materials,
      this.cellSize,
    );
    this.regionOutlinePass = new RegionOutlinePass(
      this.resources,
      this.materials,
    );
    this.applySeed(this.seedSource);
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) {
      return;
    }

    this.canvasWidth = width;
    this.canvasHeight = height;
    this.resources.setSize(width, height);

    const { width: nextWidth, height: nextHeight } = this.getTargetGridSize();

    if (nextWidth !== this.targets.width || nextHeight !== this.targets.height) {
      this.resizeGrid(nextWidth, nextHeight);
      return;
    }

    this.render();
  }

  setWrapGrid(wrapGrid: boolean) {
    this.simulationPass.setWrapGrid(wrapGrid);
    this.materials.glow.uniforms.wrapGrid.value = wrapGrid;
    this.render();
  }

  setRuleMasks(ruleMasks: NeighborhoodRuleMasks) {
    const stateCountChanged = ruleMasks.stateCount !== this.stateCount;

    this.simulationPass.setRuleMasks(ruleMasks);

    if (stateCountChanged) {
      this.stateCount = ruleMasks.stateCount;
      this.materials.display.uniforms.stateCount.value = ruleMasks.stateCount;
      this.stateCountMutationPass.setRuleConfiguration(
        this.stateCount,
        this.ruleSplitSettings,
      );
      this.brushPass.setRuleConfiguration(
        this.stateCount,
        this.ruleSplitSettings,
      );
      this.syncRuleSplitDisplayConfiguration();
      this.stateCountMutationPass.normalize();
      this.render();
    }
  }

  setRuleSplitSettings(ruleSplitSettings: EngineRuleSplitSettings) {
    const previousUsesRegionalStateCount = usesRegionalRuleStateCount(
      this.stateCount,
      this.ruleSplitSettings,
    );
    const nextUsesRegionalStateCount = usesRegionalRuleStateCount(
      this.stateCount,
      ruleSplitSettings,
    );
    const stateContractChanged =
      previousUsesRegionalStateCount !== nextUsesRegionalStateCount
      || (
        nextUsesRegionalStateCount
        && ruleSplitSettings.secondaryRuleMasks.stateCount
          !== this.ruleSplitSettings.secondaryRuleMasks.stateCount
      );

    this.ruleSplitSettings = ruleSplitSettings;
    this.materials.setRuleSplitSelector(ruleSplitSettings.selector);
    this.simulationPass.setRuleSplitSettings(ruleSplitSettings);
    this.stateCountMutationPass.setRuleConfiguration(
      this.stateCount,
      ruleSplitSettings,
    );
    this.brushPass.setRuleConfiguration(this.stateCount, ruleSplitSettings);
    this.syncRuleSplitDisplayConfiguration();

    if (stateContractChanged) {
      this.stateCountMutationPass.normalize();
    }

    this.render();
  }

  setRegionOverlaySettings(
    regionOverlaySettings: EngineRegionOverlaySettings,
  ) {
    this.regionOverlaySettings = regionOverlaySettings;
    this.render();
  }

  setVisualSettings(visualSettings: EngineVisualSettings) {
    this.visualSettings = visualSettings;
    this.simulationPass.setVisualSettings(visualSettings);
    const liveCellsVisible = areLivingCellColorsVisible({
      ageLayerEnabled: visualSettings.visualLayers.age,
      monoColorEnabled: visualSettings.monoColorEnabled,
    });
    this.syncCellPresentationUniforms();
    this.materials.display.uniforms.livingCellSizingMode.value =
      cellSizingModeToUniform(visualSettings.cellSizing.living.mode);
    this.materials.display.uniforms.livingCellSizingRange.value.set(
      visualSettings.cellSizing.living.minFill,
      visualSettings.cellSizing.living.maxFill,
    );
    this.materials.display.uniforms.refractoryCellSizingMode.value =
      cellSizingModeToUniform(visualSettings.cellSizing.refractory.mode);
    this.materials.display.uniforms.refractoryCellSizingRange.value.set(
      visualSettings.cellSizing.refractory.minFill,
      visualSettings.cellSizing.refractory.maxFill,
    );
    this.materials.display.uniforms.trailCellSizingMode.value =
      cellSizingModeToUniform(visualSettings.cellSizing.trails.mode);
    this.materials.display.uniforms.trailCellSizingRange.value.set(
      visualSettings.cellSizing.trails.minFill,
      visualSettings.cellSizing.trails.maxFill,
    );
    this.materials.display.uniforms.ageLayerEnabled.value = visualSettings.visualLayers.age;
    this.materials.display.uniforms.liveCellsVisible.value = liveCellsVisible;
    this.materials.display.uniforms.refractoryLayerEnabled.value =
      visualSettings.visualLayers.refractory;
    this.materials.display.uniforms.trailsLayerEnabled.value =
      visualSettings.visualLayers.trails;
    this.materials.display.uniforms.trailAfterRefractory.value =
      visualSettings.trailOnset === 'after-refractory';
    this.materials.display.uniforms.deathLineagesEnabled.value =
      visualSettings.deathLineagesEnabled;
    this.materials.display.uniforms.lineageMixAmount.value = visualSettings.lineageMixAmount;
    this.materials.display.uniforms.backgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.materials.stateTextureDisplay.uniforms.backgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.materials.display.uniforms.lineageColors.value = createLineageColorUniforms(
      visualSettings.lineageColors,
    );
    this.materials.seedPreview.uniforms.lineageColors.value = createLineageColorUniforms(
      visualSettings.lineageColors,
    );
    this.materials.display.uniforms.stateCount.value = visualSettings.stateCount;
    this.materials.display.uniforms.monoColor.value.copy(createVector(visualSettings.monoColor));
    this.materials.display.uniforms.ageColors.value = createGradientColorUniforms(
      visualSettings.ageGradient,
    );
    this.materials.display.uniforms.agePositions.value = createGradientPositionUniforms(
      visualSettings.ageGradient,
    );
    this.materials.display.uniforms.ageStopCount.value =
      visualSettings.ageGradient.colors.length;
    this.materials.display.uniforms.trailColors.value = createGradientColorUniforms(
      visualSettings.trailGradient,
    );
    this.materials.display.uniforms.trailPositions.value = createGradientPositionUniforms(
      visualSettings.trailGradient,
    );
    this.materials.display.uniforms.trailStopCount.value =
      visualSettings.trailGradient.colors.length;
    this.materials.display.uniforms.refractoryColors.value = createGradientColorUniforms(
      visualSettings.refractoryGradient,
    );
    this.materials.display.uniforms.refractoryPositions.value = createGradientPositionUniforms(
      visualSettings.refractoryGradient,
    );
    this.materials.display.uniforms.refractoryStopCount.value =
      visualSettings.refractoryGradient.colors.length;
    this.materials.glow.uniforms.glowRadius.value = visualSettings.glowRadius;
    this.materials.persistence.uniforms.persistenceAmount.value =
      visualSettings.persistenceAmount;

    if (
      !areColorsEqual(
        this.materials.persistence.uniforms.backgroundColor.value,
        visualSettings.backgroundColor,
      )
    ) {
      this.targets.clearPersistenceTargets(this.resources, visualSettings.backgroundColor);
    }

    this.materials.persistence.uniforms.backgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.materials.texture.uniforms.cellBackgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.materials.previewOverlay.uniforms.cellBackgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.materials.seedPreview.uniforms.cellBackgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.syncLineageShaderConfiguration();
    this.render();
  }

  setSelectedLineageId(selectedLineageId: number) {
    this.selectedLineageId = selectedLineageId;
    this.simulationPass.setSelectedLineageId(selectedLineageId);
  }

  private setSeedSourceLineageEncoding(source: SeedSource) {
    this.lineageEncoding = getSeedSourceLineageEncoding(source);
    this.syncLineageShaderConfiguration();
  }

  private syncLineageShaderConfiguration() {
    const lineageRuleStrategy = resolveLineageRuleStrategy({
      indexedLineageCount: this.visualSettings.indexedLineageCount,
      lineageEncoding: this.lineageEncoding,
    });
    const lineageDisplayStrategy = resolveLineageDisplayStrategy({
      indexedLineageColorsEnabled: this.visualSettings.lineageColorEnabled,
      lineageEncoding: this.lineageEncoding,
    });

    this.simulationPass.setLineageConfiguration(
      this.lineageEncoding,
      lineageRuleStrategy,
    );

    const displayFragmentShader = getDisplayFragmentShader(
      lineageDisplayStrategy,
      getRegionalRuleStateCountSelectorKind(
        this.stateCount,
        this.ruleSplitSettings,
      ),
    );

    if (this.materials.display.fragmentShader !== displayFragmentShader) {
      this.materials.display.fragmentShader = displayFragmentShader;
      this.materials.display.needsUpdate = true;
    }
  }

  applySeed(
    seedSource = this.seedSource,
    selectedLineageId = this.selectedLineageId,
  ) {
    this.seedSource = seedSource;
    this.setSelectedLineageId(selectedLineageId);
    this.setSeedSourceLineageEncoding(seedSource);
    this.seedPass.applySeed(
      this.seedSource,
      this.visualSettings,
    );
    if (usesRegionalRuleStateCount(this.stateCount, this.ruleSplitSettings)) {
      this.stateCountMutationPass.normalize();
    }
    this.targets.clearPersistenceTargets(this.resources, this.visualSettings.backgroundColor);
    this.render();
  }

  paintBrush(brushStamp: BrushStamp) {
    const lineageId = this.getDirectMutationLineageId(brushStamp.lineageId);

    if (this.brushPass.paintBrush({ ...brushStamp, lineageId })) {
      this.render();
      return true;
    }

    return false;
  }

  applyLineageMutation(
    mutation: LineageMutation,
    retainedSeedSource: SeedSource,
  ) {
    const mutationMatchesEncoding =
      (mutation.type === 'remove-indexed' &&
        this.lineageEncoding === 'indexed') ||
      (mutation.type === 'reset-to-indexed' &&
        this.lineageEncoding === 'hue-saturation');

    if (!mutationMatchesEncoding) {
      return;
    }

    this.lineageMutationPass.apply(mutation);
    this.seedSource = retainedSeedSource;

    if (mutation.type === 'reset-to-indexed') {
      this.lineageEncoding = 'indexed';
      this.syncLineageShaderConfiguration();
    }

    this.targets.clearPersistenceTargets(this.resources, this.visualSettings.backgroundColor);
    this.render();
  }

  setPreviewOverlay(previewOverlay: PreviewOverlay) {
    this.previewPass.setPreviewOverlay(previewOverlay);
    this.render();
  }

  setSeedPreviewOverlay(seedPreviewOverlay: SeedPreviewOverlay) {
    this.seedPreviewPass.setPreviewOverlay(seedPreviewOverlay);
    this.render();
  }

  setSelectionBounds(bounds: GridRect | null) {
    if (this.previewPass.setSelectionBounds(bounds)) {
      this.render();
    }
  }

  setSelectionHandleVisible(visible: boolean) {
    if (this.previewPass.setSelectionHandleVisible(visible)) {
      this.render();
    }
  }

  getStateRevision() {
    return this.targets.stateRevision;
  }

  /** Queue exact state bytes without blocking on the GPU or advancing the simulation. */
  async captureStateRegion(requestedBounds: GridRect): Promise<GridStateRegion> {
    const grid = { columns: this.targets.width, rows: this.targets.height };
    const bounds = intersectGridRect(requestedBounds, grid.columns, grid.rows);

    if (!bounds) {
      throw new Error('Selection must contain grid cells with valid integer bounds.');
    }

    const data = new Uint8Array(bounds.width * bounds.height * 4);
    const result = await this.resources.renderer.readRenderTargetPixelsAsync(
      this.targets.readTarget,
      bounds.x,
      bounds.y,
      bounds.width,
      bounds.height,
      data,
    );

    if (result !== data) {
      throw new Error('The grid state is not available for readback.');
    }

    return { bounds, grid, data };
  }

  zoomViewportAt(point: ViewportPoint, direction: number) {
    const fittedPoint = this.getFittedViewportPoint(point);

    if (!fittedPoint) {
      return;
    }

    if (this.viewport.zoomAt(fittedPoint, direction)) {
      this.viewport.syncUniforms(this.materials);
      this.onViewportZoomChange?.(this.viewport.viewportZoom);
      this.render();
    }
  }

  setViewportZoom(viewportZoom: number, anchor: ViewportPoint = { x: 0.5, y: 0.5 }) {
    const fittedAnchor = this.getFittedViewportPoint(anchor) ?? { x: 0.5, y: 0.5 };

    if (this.viewport.setZoom(viewportZoom, fittedAnchor)) {
      this.viewport.syncUniforms(this.materials);
      this.onViewportZoomChange?.(this.viewport.viewportZoom);
      this.render();
    }
  }

  setDisplayMode(displayMode: DisplayMode) {
    if (displayMode === this.displayMode) {
      return;
    }

    this.displayMode = displayMode;
    this.syncCellPresentationUniforms();
    this.resources.setDisplayMode(displayMode);
    this.resizeToCurrentMode();
  }

  setPlanetViewSettings(planetViewSettings: PlanetViewSettings) {
    const previousMapWidth = this.planetViewSettings.mapWidth;

    this.planetViewSettings = planetViewSettings;
    this.resources.setPlanetViewSettings(planetViewSettings);

    if (this.displayMode === 'planet' && planetViewSettings.mapWidth !== previousMapWidth) {
      this.resizeToCurrentMode();
      return;
    }

    this.render();
  }

  panViewportBy(delta: ViewportPoint) {
    if (this.viewport.panBy(this.getFittedViewportDelta(delta))) {
      this.viewport.syncUniforms(this.materials);
      this.render();
    }
  }

  getCellFromViewportPoint(point: ViewportPoint, clampToGrid = false) {
    const fittedPoint = this.getFittedViewportPoint(point, clampToGrid);

    if (!fittedPoint) {
      return null;
    }

    return this.viewport.getCellFromViewportPoint(
      fittedPoint,
      this.targets.width,
      this.targets.height,
    );
  }

  getViewportPointFromGridPoint(point: GridCell): ViewportPoint {
    const fittedScale = this.getFlatFittedScale();
    const viewportPoint = this.viewport.getViewportPointFromGridPoint(
      point,
      this.targets.width,
      this.targets.height,
    );

    return {
      x: (1 - fittedScale.x) * 0.5 + viewportPoint.x * fittedScale.x,
      y: (1 - fittedScale.y) * 0.5 + viewportPoint.y * fittedScale.y,
    };
  }

  clear() {
    this.targets.clearStateTarget(this.resources, this.targets.readTarget);
    this.targets.clearStateTarget(this.resources, this.targets.writeTarget);
    this.targets.clearPersistenceTargets(this.resources, this.visualSettings.backgroundColor);
    this.render();
  }

  invert() {
    this.transformCanvas('invert');
  }

  transformCanvas(transformType: CanvasTransformType) {
    this.gridMutationPass.transform(
      transformType,
      this.visualSettings,
      this.getDirectMutationLineageId(this.selectedLineageId),
    );
    this.targets.clearPersistenceTargets(this.resources, this.visualSettings.backgroundColor);
    this.render();
  }

  step() {
    this.simulationPass.step();
    this.render();
  }

  stepForAnimationFrame() {
    // Flat effects advance per step; spatial display can present the batch's final state.
    if (this.displayMode !== 'spatial') {
      this.step();
      return;
    }

    this.simulationPass.step();
    this.spatialRenderPending = true;
  }

  resetSceneCamera() {
    this.resources.resetSceneCamera();
    this.render();
  }

  setCameraNavigation(settings: CameraNavigationSettings) {
    this.resources.setCameraNavigation(settings);
    this.render();
  }

  renderViewAnimationFrame(automataFrameRendered = false, deltaSeconds = 0) {
    if (this.displayMode === 'spatial') {
      // Camera damping runs once per animation frame, independent of simulation steps.
      const cameraChanged = this.resources.updateSceneCamera(deltaSeconds);
      if (this.spatialRenderPending) {
        this.render();
      } else if (this.latestOutputTexture && cameraChanged) {
        this.presentOutputTexture(this.latestOutputTexture, { advanceAnimation: false });
      }
      return;
    }
    if (
      this.displayMode !== 'planet' ||
      this.planetViewSettings.projection !== 'sphere' ||
      automataFrameRendered
    ) {
      return;
    }

    if (!this.latestOutputTexture) {
      this.render();
      return;
    }

    this.resources.renderPlanetTexture(
      this.latestOutputTexture,
      this.regionOverlaySettings,
      this.ruleSplitSettings.selector,
      this.targets.width,
      this.targets.height,
    );
  }

  render() {
    this.resources.invalidateSurfacePresentation();
    this.renderDisplayTarget();
    const outputTexture = this.renderOutputTexture();
    this.latestOutputTexture = outputTexture;
    this.presentOutputTexture(outputTexture);
    this.spatialRenderPending = false;
  }

  getSelectionImageSize(requestedBounds: GridRect) {
    if (this.displayMode !== 'flat' || this.canvasWidth <= 0 || this.canvasHeight <= 0) return null;
    const bounds = intersectGridRect(requestedBounds, this.targets.width, this.targets.height);
    if (!bounds) return null;
    const fittedScale = this.getFlatFittedScale();
    const { width, height } = this.resources.renderer.domElement;
    const zoom = this.viewport.viewportZoom;
    return {
      width: Math.max(1, Math.round(bounds.width / this.targets.width * width * fittedScale.x * zoom)),
      height: Math.max(1, Math.round(bounds.height / this.targets.height * height * fittedScale.y * zoom)),
    };
  }

  captureImage(settings: ImageExportSettings, selection?: GridRect) {
    const contextLost = this.resources.renderer.getContext().isContextLost();
    if (this.spatialRenderPending && !contextLost) this.render();
    const outputTexture = this.latestOutputTexture;
    if (!outputTexture || contextLost) {
      throw new Error('The canvas is not ready for image export.');
    }

    if (selection) {
      const bounds = intersectGridRect(selection, this.targets.width, this.targets.height);
      const size = bounds ? this.getSelectionImageSize(bounds) : null;
      if (!bounds || !size) throw new Error('Select cells in the flat grid to export a selection image.');
      return captureSelectionImage(this.resources, {
        sourceTexture: outputTexture,
        bounds,
        grid: { columns: this.targets.width, rows: this.targets.height },
        size,
        cellBackgroundColor: this.materials.texture.uniforms.cellBackgroundColor.value,
        cellShape: this.materials.texture.uniforms.cellShape.value,
      }, settings);
    }

    try {
      // Re-present the composed image without advancing simulation or Persistence history.
      this.presentOutputTexture(outputTexture, { overlays: false, advanceAnimation: false });
      return captureCanvasImage(this.resources.renderer.domElement, settings);
    } finally {
      // toBlob has already copied the clean frame, so editing overlays can return immediately.
      this.presentOutputTexture(outputTexture, { advanceAnimation: false });
    }
  }

  dispose() {
    this.targets.dispose();
    this.materials.dispose();
    this.brushPass.dispose();
    this.emptyMaskTexture.dispose();
    this.previewPass.dispose();
    this.seedPreviewPass.dispose();
    this.resources.dispose();
  }

  getGridMetrics() {
    const autoGridSize = this.getAutoGridSize();
    const maxGridSize = this.getMaxGridSize();

    return {
      columns: this.targets.width,
      rows: this.targets.height,
      cellSize: this.cellSize,
      autoColumns: autoGridSize.width,
      autoRows: autoGridSize.height,
      maxColumns: maxGridSize.width,
      maxRows: maxGridSize.height,
    };
  }

  private presentOutputTexture(
    outputTexture: Texture,
    { overlays = true, advanceAnimation = true }: {
      overlays?: boolean;
      advanceAnimation?: boolean;
    } = {},
  ) {
    if (this.displayMode === 'spatial') {
      this.resources.renderSurfaceTexture(
        this.targets.readTarget.texture,
        outputTexture,
        this.targets.width,
        this.targets.height,
        this.visualSettings,
        this.ruleSplitSettings,
        overlays ? this.regionOverlaySettings : { ...this.regionOverlaySettings, visible: false },
      );
      return;
    }
    if (this.displayMode === 'planet' && this.planetViewSettings.projection === 'sphere') {
      this.resources.renderPlanetTexture(
        outputTexture,
        overlays ? this.regionOverlaySettings : { ...this.regionOverlaySettings, visible: false },
        this.ruleSplitSettings.selector,
        this.targets.width,
        this.targets.height,
        advanceAnimation,
      );
      return;
    }

    if (this.displayMode === 'planet') {
      this.renderFittedTexture(outputTexture);
      if (overlays) this.regionOutlinePass.render(this.regionOverlaySettings, 'fitted');
      return;
    }

    this.renderViewportTexture(outputTexture);
    if (!overlays) return;
    if (!this.seedPreviewPass.render(outputTexture, this.visualSettings)) {
      this.previewPass.render(outputTexture);
    }

    this.regionOutlinePass.render(this.regionOverlaySettings, 'viewport');
    this.previewPass.renderSelection();
  }

  private renderDisplayTarget() {
    const displayMaterial = this.visualSettings.outputMode === 'state-texture'
      ? this.materials.stateTextureDisplay
      : this.materials.display;

    displayMaterial.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.resources.renderMaterial(displayMaterial, this.targets.displayTarget);
  }

  private renderPersistenceTarget(sourceTexture: Texture) {
    this.materials.persistence.uniforms.currentTexture.value =
      sourceTexture;
    this.materials.persistence.uniforms.previousPersistenceTexture.value =
      this.targets.persistenceReadTarget.texture;
    this.materials.persistence.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.resources.renderMaterial(
      this.materials.persistence,
      this.targets.persistenceWriteTarget,
    );
    this.resources.renderer.setRenderTarget(null);
    this.targets.swapPersistenceTargets();
  }

  private renderOutputTexture(): Texture {
    let outputTexture = this.targets.displayTarget.texture;

    if (this.visualSettings.outputMode === 'state-texture' || this.displayMode === 'spatial') {
      this.persistenceWasEnabled = false;
      return outputTexture;
    }

    const cellSizingEffective = this.isCellSizingEffective();

    const glowEffective = !cellSizingEffective
      && this.visualSettings.glowEnabled
      && areLivingCellColorsVisible({
        ageLayerEnabled: this.visualSettings.visualLayers.age,
        monoColorEnabled: this.visualSettings.monoColorEnabled,
      });

    if (glowEffective) {
      this.renderGlowTarget();
      outputTexture = this.targets.effectTarget.texture;
    }

    if (
      cellSizingEffective
      || this.visualSettings.persistenceAmount <= 0
    ) {
      this.persistenceWasEnabled = false;
      return outputTexture;
    }

    if (!this.persistenceWasEnabled) {
      this.targets.clearPersistenceTargets(this.resources, this.visualSettings.backgroundColor);
    }
    this.renderPersistenceTarget(outputTexture);
    this.persistenceWasEnabled = true;
    return this.targets.persistenceReadTarget.texture;
  }

  private renderGlowTarget() {
    this.materials.glow.uniforms.baseTexture.value = this.targets.displayTarget.texture;
    this.materials.glow.uniforms.stateTexture.value = this.targets.readTarget.texture;
    this.resources.renderMaterial(this.materials.glow, this.targets.effectTarget);
  }

  private isCellSizingEffective() {
    return this.visualSettings.outputMode === 'composed'
      && this.visualSettings.cellSizingEnabled
      && !(this.displayMode === 'spatial' && this.visualSettings.surfaceType === 'smooth')
      && this.displayMode !== 'planet';
  }

  private syncCellPresentationUniforms() {
    const cellSizingEffective = this.isCellSizingEffective();
    const cellShape = this.visualSettings.outputMode === 'composed'
      && this.displayMode === 'flat'
      ? cellShapeToUniform(this.visualSettings.cellShape)
      : 0;

    this.materials.display.uniforms.cellSizingEnabled.value =
      cellSizingEffective;
    this.materials.texture.uniforms.cellShape.value = cellShape;
    this.materials.previewOverlay.uniforms.cellShape.value = cellShape;
    this.materials.seedPreview.uniforms.cellShape.value = cellShape;
  }

  private syncRuleSplitDisplayConfiguration() {
    this.materials.display.uniforms.secondaryStateCount.value =
      this.ruleSplitSettings.secondaryRuleMasks.stateCount;
    this.syncLineageShaderConfiguration();
  }

  private renderViewportTexture(sourceTexture: Texture) {
    this.materials.texture.uniforms.sourceTexture.value = sourceTexture;
    this.syncFittedScaleUniforms();
    this.viewport.syncUniforms(this.materials);
    this.resources.renderMaterial(this.materials.texture);
  }

  private renderFittedTexture(sourceTexture: Texture) {
    const canvasAspect = this.canvasHeight > 0 ? this.canvasWidth / this.canvasHeight : 1;
    const textureAspect = this.targets.width / this.targets.height;
    const fittedScale =
      canvasAspect > textureAspect
        ? { x: textureAspect / canvasAspect, y: 1 }
        : { x: 1, y: canvasAspect / textureAspect };

    this.materials.fittedTexture.uniforms.sourceTexture.value = sourceTexture;
    this.materials.fittedTexture.uniforms.fittedScale.value.set(
      fittedScale.x,
      fittedScale.y,
    );
    this.materials.regionOutline.uniforms.fittedScale.value.set(
      fittedScale.x,
      fittedScale.y,
    );
    this.resources.renderMaterial(this.materials.fittedTexture);
  }

  private resizeGrid(width: number, height: number) {
    this.targets.resize(width, height);
    this.previewPass.setSelectionBounds(null);
    this.materials.setGridSize(width, height);
    this.viewport.clampOrigin();
    this.viewport.syncUniforms(this.materials);
    this.emitGridMetrics();
    this.applySeed(this.seedSource);
  }

  private emitGridMetrics() {
    this.onGridMetricsChange?.(this.getGridMetrics());
  }

  private resizeToCurrentMode() {
    if (this.canvasWidth <= 0 || this.canvasHeight <= 0) {
      return;
    }

    const { width, height } = this.getTargetGridSize();

    if (width !== this.targets.width || height !== this.targets.height) {
      this.resizeGrid(width, height);
      return;
    }

    this.render();
  }

  private getTargetGridSize() {
    const autoGridSize = this.getAutoGridSize();

    if (this.displayMode === 'planet') {
      const mapWidth = Math.max(MINIMUM_GRID_CELLS * 2, this.planetViewSettings.mapWidth);

      return {
        width: mapWidth,
        height: Math.max(MINIMUM_GRID_CELLS, Math.floor(mapWidth / 2)),
      };
    }

    if (this.gridResolution.mode === 'manual') {
      return {
        width: clampGridCellCount(this.gridResolution.manualColumns, autoGridSize.width),
        height: clampGridCellCount(this.gridResolution.manualRows, autoGridSize.height),
      };
    }

    return autoGridSize;
  }

  private getAutoGridSize() {
    const baseWidth = Math.max(MINIMUM_GRID_CELLS, Math.ceil(this.canvasWidth / this.cellSize));
    const baseHeight = Math.max(MINIMUM_GRID_CELLS, Math.ceil(this.canvasHeight / this.cellSize));

    if (this.gridResolution.mode === 'auto-odd') {
      return {
        width: quantizeGridCellParity(baseWidth, 'odd'),
        height: quantizeGridCellParity(baseHeight, 'odd'),
      };
    }

    if (this.gridResolution.mode === 'auto-even') {
      return {
        width: quantizeGridCellParity(baseWidth, 'even'),
        height: quantizeGridCellParity(baseHeight, 'even'),
      };
    }

    return {
      width: baseWidth,
      height: baseHeight,
    };
  }

  private getMaxGridSize() {
    return {
      width: Math.max(MINIMUM_GRID_CELLS, Math.ceil(this.canvasWidth)),
      height: Math.max(MINIMUM_GRID_CELLS, Math.ceil(this.canvasHeight)),
    };
  }

  private syncFittedScaleUniforms() {
    const fittedScale = this.getFlatFittedScale();

    this.materials.texture.uniforms.fittedScale.value.copy(fittedScale);
    this.materials.regionOutline.uniforms.fittedScale.value.copy(fittedScale);
    this.materials.previewOverlay.uniforms.fittedScale.value.copy(fittedScale);
    this.materials.selectionOverlay.uniforms.fittedScale.value.copy(fittedScale);
    this.materials.seedPreview.uniforms.fittedScale.value.copy(fittedScale);
  }

  private getFittedViewportPoint(
    point: ViewportPoint,
    clampToGrid = false,
  ): ViewportPoint | null {
    const fittedScale = this.getFlatFittedScale();
    const offsetX = (1 - fittedScale.x) * 0.5;
    const offsetY = (1 - fittedScale.y) * 0.5;
    const x = (point.x - offsetX) / fittedScale.x;
    const y = (point.y - offsetY) / fittedScale.y;

    if (!clampToGrid && (x < 0 || x > 1 || y < 0 || y > 1)) {
      return null;
    }

    return { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) };
  }

  private getFittedViewportDelta(delta: ViewportPoint): ViewportPoint {
    const fittedScale = this.getFlatFittedScale();

    return {
      x: delta.x / fittedScale.x,
      y: delta.y / fittedScale.y,
    };
  }

  private getFlatFittedScale() {
    if (
      this.displayMode !== 'flat' ||
      this.gridResolution.mode !== 'manual' ||
      this.canvasWidth <= 0 ||
      this.canvasHeight <= 0
    ) {
      return new Vector2(1, 1);
    }

    const canvasAspect = this.canvasWidth / this.canvasHeight;
    const gridAspect = this.targets.width / this.targets.height;

    if (canvasAspect > gridAspect) {
      return new Vector2(gridAspect / canvasAspect, 1);
    }

    return new Vector2(1, canvasAspect / gridAspect);
  }

  private getDirectMutationLineageId(indexedLineageId: number) {
    return this.lineageEncoding === 'indexed'
      ? indexedLineageId
      : HUE_SATURATION_NEUTRAL_LINEAGE_BYTE;
  }
}

function clampGridCellCount(value: number, maxValue: number) {
  if (!Number.isFinite(value)) {
    return MINIMUM_GRID_CELLS;
  }

  return clampInteger(value, MINIMUM_GRID_CELLS, maxValue);
}

function quantizeGridCellParity(value: number, parity: 'odd' | 'even') {
  const targetRemainder = parity === 'odd' ? 1 : 0;

  if (value % 2 === targetRemainder) {
    return value;
  }

  if (value - 1 >= MINIMUM_GRID_CELLS) {
    return value - 1;
  }

  return value + 1;
}
