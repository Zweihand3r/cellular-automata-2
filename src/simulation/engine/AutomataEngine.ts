import { DataTexture, Vector2, type Texture } from 'three';
import type { SceneForm } from '../../constants/scene';
import { MAX_GRID_DIMENSION } from '../../constants/grid';
import type { DisplayMode } from '../../constants/displayModes';
import type { CameraNavigationSettings, SceneCameraView } from '../../constants/camera';
import type { PlaneCameraFrame } from '../camera/cameraFraming';
import type { SceneCameraPoses } from '../camera/sceneCameraPose';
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
  SelectionCaptureOptions,
  SelectionFrameKind,
  SelectionImageRequest,
  ViewportPoint,
} from './engineTypes';
import {
  getRegionalPresentationSelectorKind,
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
import {
  assertSelectionSize,
  captureSelectionImage,
  createSelectionFrameRenderer,
  type SelectionFrameRenderer,
} from '../export/selectionImage';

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
  private readonly flatViewport: ViewportController;
  private readonly previewViewport = new ViewportController();
  private readonly emptyMaskTexture: DataTexture;
  private readonly onGridMetricsChange?: (metrics: GridMetrics) => void;
  private readonly onViewportZoomChange?: (viewportZoom: number) => void;
  private readonly cellSize: number;
  private readonly gridResolution: GridResolutionSettings;
  private displayMode: DisplayMode;
  private sceneForm: SceneForm;
  private canvasWidth = 0;
  private canvasHeight = 0;
  private visualSettings: EngineVisualSettings;
  private seedSource: SeedSource;
  private selectedLineageId: number;
  private lineageEncoding: LineageEncoding = 'indexed';
  private stateCount: number;
  private ruleSplitSettings: EngineRuleSplitSettings;
  private regionOverlaySettings: EngineRegionOverlaySettings;
  private latestOutputTexture: Texture | null = null;
  private persistenceWasEnabled = false;
  // Animation-frame steps leave work for the frame's end: 'compose' still needs
  // the display/effect chain, 'present' only redraws the cached composition.
  private pendingFrame: 'none' | 'present' | 'compose' = 'none';
  private recordingPresentation = false;
  private selectionCapture: {
    renderer: SelectionFrameRenderer;
    options: SelectionCaptureOptions;
  } | null = null;
  private renderingStep = false;

  constructor({
    canvas,
    cellSize,
    gridResolution,
    viewportZoom,
    displayMode,
    sceneForm,
    sceneBlackBackground,
    cameraNavigation,
    cameraPoses,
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
    this.sceneForm = sceneForm;
    this.visualSettings = visualSettings;
    this.seedSource = seedSource;
    this.selectedLineageId = selectedLineageId;
    this.stateCount = ruleMasks.stateCount;
    this.ruleSplitSettings = ruleSplitSettings;
    this.regionOverlaySettings = regionOverlaySettings;
    this.onGridMetricsChange = onGridMetricsChange;
    this.onViewportZoomChange = onViewportZoomChange;
    this.flatViewport = new ViewportController();
    this.flatViewport.setZoom(viewportZoom);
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
      viewportOrigin: this.flatViewport.origin,
      viewportZoom: this.flatViewport.viewportZoom,
    });
    this.resources = new EngineResources(
      canvas,
      this.materials.display,
      planetViewSettings,
      displayMode,
      sceneForm,
      cameraNavigation,
      visualSettings.sceneCameraProjection,
      cameraPoses,
    );
    this.resources.setSceneBlackBackground(sceneBlackBackground);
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

  private get viewport() {
    return this.seedPreviewPass.isVisible ? this.previewViewport : this.flatViewport;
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

    this.emitGridMetrics();
    this.presentLatestOutput();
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
    this.presentLatestOutput();
  }

  setVisualSettings(visualSettings: EngineVisualSettings) {
    this.resources.setPlanetPlain(visualSettings.planetPlain);
    this.resources.setCameraProjection(visualSettings.sceneCameraProjection);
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
    this.materials.display.uniforms.secondaryAgeLayerEnabled.value =
      visualSettings.regionBVisualLayers.age;
    this.materials.display.uniforms.secondaryLiveCellsVisible.value =
      areLivingCellColorsVisible({
        ageLayerEnabled: visualSettings.regionBVisualLayers.age,
        monoColorEnabled: visualSettings.monoColorEnabled,
      });
    this.materials.display.uniforms.secondaryRefractoryLayerEnabled.value =
      visualSettings.regionBVisualLayers.refractory;
    this.materials.display.uniforms.secondaryTrailsLayerEnabled.value =
      visualSettings.regionBVisualLayers.trails;
    this.materials.display.uniforms.trailAfterRefractory.value =
      visualSettings.trailOnset === 'after-refractory';
    this.materials.display.uniforms.deathLineagesEnabled.value =
      visualSettings.deathLineagesEnabled;
    this.materials.display.uniforms.lineageMixAmount.value = visualSettings.lineageMixAmount;
    const backgroundColor = createVector(visualSettings.backgroundColor);
    this.materials.display.uniforms.backgroundColor.value.copy(backgroundColor);
    this.materials.stateTextureDisplay.uniforms.backgroundColor.value.copy(backgroundColor);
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

    this.materials.persistence.uniforms.backgroundColor.value.copy(backgroundColor);
    this.materials.texture.uniforms.cellBackgroundColor.value.copy(backgroundColor);
    this.materials.previewOverlay.uniforms.cellBackgroundColor.value.copy(backgroundColor);
    this.materials.seedPreview.uniforms.cellBackgroundColor.value.copy(backgroundColor);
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
      getRegionalPresentationSelectorKind(
        this.stateCount,
        this.ruleSplitSettings,
        this.visualSettings,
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
    this.presentLatestOutput();
  }

  setSeedPreviewOverlay(seedPreviewOverlay: SeedPreviewOverlay) {
    const wasVisible = this.seedPreviewPass.isVisible;
    this.seedPreviewPass.setPreviewOverlay(seedPreviewOverlay);
    this.resources.setPreviewActive(this.seedPreviewPass.isVisible);
    if (!wasVisible && this.seedPreviewPass.isVisible) this.previewViewport.setZoom(1);
    this.presentLatestOutput();
  }

  setSelectionBounds(bounds: GridRect | null) {
    if (this.previewPass.setSelectionBounds(bounds)) {
      this.presentLatestOutput();
    }
  }

  setSelectionHandleVisible(visible: boolean) {
    if (this.previewPass.setSelectionHandleVisible(visible)) {
      this.presentLatestOutput();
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
    if (this.viewport.zoomAt(point, direction)) {
      if (!this.seedPreviewPass.isVisible) this.onViewportZoomChange?.(this.viewport.viewportZoom);
      this.presentLatestOutput();
    }
  }

  setViewportZoom(viewportZoom: number, anchor: ViewportPoint = { x: 0.5, y: 0.5 }) {
    if (this.flatViewport.setZoom(viewportZoom, anchor)) {
      if (!this.seedPreviewPass.isVisible) this.onViewportZoomChange?.(this.viewport.viewportZoom);
      this.presentLatestOutput();
    }
  }

  setDisplayMode(displayMode: DisplayMode) {
    if (displayMode === this.displayMode) {
      return;
    }

    if (displayMode !== 'flat') this.endSelectionCapture('Left Flat view');
    this.displayMode = displayMode;
    this.syncCellPresentationUniforms();
    this.resources.setDisplayMode(displayMode);
    this.render();
  }

  setSceneForm(sceneForm: SceneForm) {
    if (sceneForm === this.sceneForm) return;
    this.sceneForm = sceneForm;
    this.resources.setSceneForm(sceneForm);
    this.render();
  }

  setPlanetViewSettings(settings: PlanetViewSettings) {
    this.resources.setPlanetViewSettings(settings);
    this.presentLatestOutput();
  }

  setSceneBlackBackground(blackBackground: boolean) {
    this.resources.setSceneBlackBackground(blackBackground);
    this.presentLatestOutput();
  }

  panViewportBy(delta: ViewportPoint) {
    if (this.viewport.panBy(delta)) {
      this.presentLatestOutput();
    }
  }

  getCellFromViewportPoint(point: ViewportPoint, clampToGrid = false) {
    return this.viewport.getCellFromViewportPoint(
      point,
      this.targets.width,
      this.targets.height,
      clampToGrid,
    );
  }

  getViewportPointFromGridPoint(point: GridCell): ViewportPoint {
    return this.viewport.getViewportPointFromGridPoint(
      point,
      this.targets.width,
      this.targets.height,
    );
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
    this.renderingStep = true;
    try {
      this.render();
    } finally {
      this.renderingStep = false;
    }
  }

  /**
   * Steps without drawing; renderViewAnimationFrame presents once per frame.
   * Persistence accumulates, and selection recordings keep, every step's
   * composition. Otherwise only the frame's last step is seen, so composing
   * waits for the frame too.
   */
  stepForAnimationFrame() {
    this.simulationPass.step();

    if (this.selectionCapture || this.isPersistenceEffective()) {
      const outputTexture = this.composeOutputTexture();
      this.pendingFrame = 'present';
      this.captureSelectionFrame(outputTexture, 'step');
    } else {
      this.pendingFrame = 'compose';
    }
  }

  applySceneCameraView(view: SceneCameraView) {
    this.resources.applySceneCameraView(view, this.getPlaneCameraFrame());
    this.render();
  }

  captureSceneCameraPoses(): SceneCameraPoses {
    return this.resources.captureSceneCameraPoses();
  }

  setCameraNavigation(settings: CameraNavigationSettings) {
    this.resources.setCameraNavigation(settings);
    this.render();
  }

  /** Recording captures the shared canvas, so editing overlays stay hidden until it ends. */
  setRecordingPresentation(active: boolean) {
    this.recordingPresentation = active;
    this.presentLatestOutput();
  }

  renderViewAnimationFrame(deltaSeconds = 0) {
    if (this.displayMode !== 'spatial') {
      this.flushPendingFrame();
      return;
    }
    // Designer's flat inspector replaces spatial drawing unless a recording hides it.
    if (this.seedPreviewPass.isVisible && !this.recordingPresentation) return;
    const viewChanged = this.resources.updateSceneCamera(deltaSeconds);
    if (this.pendingFrame !== 'none') {
      this.flushPendingFrame();
    } else if (this.latestOutputTexture && viewChanged) {
      this.presentOutputTexture(this.latestOutputTexture);
    }
  }

  private flushPendingFrame() {
    if (this.pendingFrame === 'compose') {
      this.render();
    } else if (this.pendingFrame === 'present' && this.latestOutputTexture) {
      this.presentOutputTexture(this.latestOutputTexture);
      this.pendingFrame = 'none';
    }
  }

  private presentLatestOutput() {
    if (this.pendingFrame !== 'none') {
      this.flushPendingFrame();
    } else if (this.latestOutputTexture) {
      // Navigation and editing overlays reuse composition without advancing Persistence.
      this.presentOutputTexture(this.latestOutputTexture);
    }
  }

  render() {
    const outputTexture = this.composeOutputTexture();
    this.presentOutputTexture(outputTexture);
    this.pendingFrame = 'none';
    this.captureSelectionFrame(outputTexture, this.renderingStep ? 'step' : 'edit');
  }

  /** Recomposes display and effects; new colors also invalidate cached spatial data. */
  private composeOutputTexture() {
    this.resources.invalidateSurfacePresentation();
    this.renderDisplayTarget();
    const outputTexture = this.renderOutputTexture();
    this.latestOutputTexture = outputTexture;
    return outputTexture;
  }

  getSelectionImageSize(requestedBounds: GridRect) {
    if (this.displayMode !== 'flat' || this.canvasWidth <= 0 || this.canvasHeight <= 0) return null;
    const bounds = intersectGridRect(requestedBounds, this.targets.width, this.targets.height);
    if (!bounds) return null;
    const fittedScale = this.getFlatFittedScale(false);
    const { width, height } = this.resources.renderer.domElement;
    const zoom = this.flatViewport.viewportZoom;
    return {
      width: Math.max(1, Math.round(bounds.width / this.targets.width * width * fittedScale.x * zoom)),
      height: Math.max(1, Math.round(bounds.height / this.targets.height * height * fittedScale.y * zoom)),
    };
  }

  /**
   * Captures the composed selection after each composition change until the
   * returned stop runs, or until the grid or view can no longer provide it.
   */
  startSelectionCapture(options: SelectionCaptureOptions) {
    const { bounds, pixelsPerCell } = options;
    if (this.displayMode !== 'flat') throw new Error('Selection recording needs the flat grid.');
    const inside = intersectGridRect(bounds, this.targets.width, this.targets.height);
    if (!inside || inside.width !== bounds.width || inside.height !== bounds.height) {
      throw new Error('Select cells in the flat grid to record a GIF.');
    }

    const size = { width: bounds.width * pixelsPerCell, height: bounds.height * pixelsPerCell };
    assertSelectionSize(this.resources, size, 'The selection GIF is too large. Lower its pixels per cell.');
    this.endSelectionCapture('Recording replaced');
    // Deferred steps must reach the composition that opens the recording.
    this.flushPendingFrame();
    const capture = {
      renderer: createSelectionFrameRenderer(this.resources, {
        bounds: inside,
        grid: { columns: this.targets.width, rows: this.targets.height },
        size,
      }),
      options,
    };
    this.selectionCapture = capture;
    // The current composition opens the recording.
    if (this.latestOutputTexture) this.captureSelectionFrame(this.latestOutputTexture, 'edit');

    return () => {
      if (this.selectionCapture === capture) this.endSelectionCapture(null);
    };
  }

  captureImage(settings: ImageExportSettings, selection?: SelectionImageRequest) {
    const contextLost = this.resources.renderer.getContext().isContextLost();
    if (this.pendingFrame !== 'none' && !contextLost) this.flushPendingFrame();
    const outputTexture = this.latestOutputTexture;
    if (!outputTexture || contextLost) {
      throw new Error('The canvas is not ready for image export.');
    }

    if (selection) {
      const bounds = intersectGridRect(selection.bounds, this.targets.width, this.targets.height);
      if (!bounds || this.displayMode !== 'flat') {
        throw new Error('Select cells in the flat grid to export a selection image.');
      }
      // Whole pixels per cell keep every exported cell the same size.
      const size = {
        width: bounds.width * selection.pixelsPerCell,
        height: bounds.height * selection.pixelsPerCell,
      };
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
      this.presentOutputTexture(outputTexture, { overlays: false });
      return captureCanvasImage(this.resources.renderer.domElement, settings);
    } finally {
      // toBlob has already copied the clean frame, so editing overlays can return immediately.
      this.presentOutputTexture(outputTexture);
    }
  }

  dispose() {
    this.endSelectionCapture('Canvas changed');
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
      viewportWidth: this.canvasWidth,
      viewportHeight: this.canvasHeight,
    };
  }

  private endSelectionCapture(reason: string | null) {
    const capture = this.selectionCapture;
    if (!capture) return;
    this.selectionCapture = null;
    capture.renderer.dispose();
    if (reason) capture.options.onEnd(reason);
  }

  private captureSelectionFrame(outputTexture: Texture, kind: SelectionFrameKind) {
    const capture = this.selectionCapture;
    if (!capture || this.displayMode !== 'flat' || !capture.options.shouldCapture(kind)) return;
    capture.options.onFrame(capture.renderer.render(outputTexture, {
      cellBackgroundColor: this.materials.texture.uniforms.cellBackgroundColor.value,
      cellShape: this.materials.texture.uniforms.cellShape.value,
    }), kind);
  }

  private presentOutputTexture(
    outputTexture: Texture,
    { overlays = !this.recordingPresentation }: {
      overlays?: boolean;
    } = {},
  ) {
    // The initial seed is composed before ResizeObserver resolves the real grid.
    // Delay camera framing and presentation until those viewport dimensions exist.
    if (this.canvasWidth <= 0 || this.canvasHeight <= 0) return;
    if (overlays && this.seedPreviewPass.isVisible) {
      this.syncViewportUniforms(true);
      this.seedPreviewPass.render(outputTexture, this.visualSettings);
      return;
    }
    if (this.displayMode === 'spatial') {
      if (this.sceneForm === 'planet') {
        this.resources.renderPlanetTexture(
          outputTexture,
          overlays ? this.regionOverlaySettings : { ...this.regionOverlaySettings, visible: false },
          this.ruleSplitSettings,
          this.targets.width,
          this.targets.height,
          this.targets.readTarget.texture,
          this.visualSettings,
        );
      } else {
        this.resources.renderSurfaceTexture(
          this.targets.readTarget.texture,
          outputTexture,
          this.targets.width,
          this.targets.height,
          this.visualSettings,
          this.ruleSplitSettings,
          overlays ? this.regionOverlaySettings : { ...this.regionOverlaySettings, visible: false },
          this.getPlaneCameraFrame(),
        );
      }
      return;
    }

    this.syncViewportUniforms(false);
    // A visible brush preview redraws the whole view along with its outline.
    if (!overlays || !this.previewPass.render(outputTexture)) {
      this.renderViewportTexture(outputTexture);
    }
    if (!overlays) return;

    this.regionOutlinePass.render(this.regionOverlaySettings);
    this.previewPass.renderSelection();
  }

  private renderDisplayTarget() {
    const rawOutput = this.visualSettings.outputMode === 'state-texture';
    const displayMaterial = rawOutput
      ? this.materials.stateTextureDisplay
      : this.materials.display;

    if (!rawOutput) {
      this.materials.display.uniforms.aliveAlpha.value = this.isGlowEffective();
    }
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
    let outputTexture: Texture = this.targets.displayTarget.texture;

    if (this.isGlowEffective()) {
      this.renderGlowTarget();
      outputTexture = this.targets.effectTarget.texture;
    }

    if (!this.isPersistenceEffective()) {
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
    this.resources.renderMaterial(this.materials.glow, this.targets.effectTarget);
  }

  /** Glow and Persistence apply to composed Flat and Plain Planet textures. */
  private usesTextureEffects() {
    return this.visualSettings.outputMode !== 'state-texture'
      && (this.displayMode !== 'spatial'
        || (this.sceneForm !== 'plane' && this.visualSettings.planetPlain));
  }

  private isGlowEffective() {
    return this.usesTextureEffects()
      && !this.isCellSizingEffective()
      && this.visualSettings.glowEnabled
      && this.hasVisibleLivingCellColors();
  }

  private isPersistenceEffective() {
    return this.usesTextureEffects()
      && !this.isCellSizingEffective()
      && this.visualSettings.persistenceAmount > 0;
  }

  // Region B may show living colours that Region A hides.
  private hasVisibleLivingCellColors() {
    const { monoColorEnabled, regionBVisualLayers, visualLayers } =
      this.visualSettings;

    return areLivingCellColorsVisible({
      ageLayerEnabled: visualLayers.age,
      monoColorEnabled,
    }) || (
      this.ruleSplitSettings.enabled
      && areLivingCellColorsVisible({
        ageLayerEnabled: regionBVisualLayers.age,
        monoColorEnabled,
      })
    );
  }

  private isCellSizingEffective() {
    return this.visualSettings.outputMode === 'composed'
      && this.visualSettings.cellSizingEnabled && this.displayMode === 'flat';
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
    this.resources.renderMaterial(this.materials.texture);
  }

  private resizeGrid(width: number, height: number) {
    this.endSelectionCapture('Grid resized');
    this.targets.resize(width, height);
    this.previewPass.setSelectionBounds(null);
    this.materials.setGridSize(width, height);
    this.emitGridMetrics();
    this.applySeed(this.seedSource);
  }

  private emitGridMetrics() {
    this.onGridMetricsChange?.(this.getGridMetrics());
  }

  private getTargetGridSize() {
    const autoGridSize = this.getAutoGridSize();

    if (this.gridResolution.mode === 'manual') {
      return {
        width: clampGridCellCount(this.gridResolution.manualColumns, this.getMaxGridSize().width),
        height: clampGridCellCount(this.gridResolution.manualRows, this.getMaxGridSize().height),
      };
    }

    return autoGridSize;
  }

  private getAutoGridSize() {
    const maximum = this.getMaxGridSize();
    const baseWidth = clampInteger(Math.ceil(this.canvasWidth / this.cellSize), MINIMUM_GRID_CELLS, maximum.width);
    const baseHeight = clampInteger(Math.ceil(this.canvasHeight / this.cellSize), MINIMUM_GRID_CELLS, maximum.height);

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
    const maximum = Math.min(MAX_GRID_DIMENSION, this.resources.renderer.capabilities.maxTextureSize);
    return { width: maximum, height: maximum };
  }

  private syncViewportUniforms(preview: boolean) {
    const viewport = preview ? this.previewViewport : this.flatViewport;
    viewport.setFittedScale(this.getFlatFittedScale(preview));
    viewport.syncUniforms(this.materials);
  }

  private getFlatFittedScale(preview: boolean) {
    if (
      (!preview && this.gridResolution.mode !== 'manual') ||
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

  private getPlaneCameraFrame(): PlaneCameraFrame {
    const viewport = this.flatViewport;
    viewport.setFittedScale(this.getFlatFittedScale(false));
    const zoom = viewport.viewportZoom;
    return {
      centerX: (viewport.origin.x + 0.5 / zoom - 0.5) * this.targets.width,
      centerZ: -(viewport.origin.y + 0.5 / zoom - 0.5) * this.targets.height,
      visibleHeight: this.targets.height / (viewport.fittedScale.y * zoom),
    };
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
