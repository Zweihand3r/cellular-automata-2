import {
  Color,
  DataTexture,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Texture,
  UnsignedByteType,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { MINIMUM_GRID_CELLS } from '../../constants/defaults';
import { MAX_AGE_GRADIENT_STOPS, type CompiledAgeGradient } from '../../constants/visualPresets';
import type { BrushMaskData, BrushShape } from '../brush/brushTypes';
import { createSeedData } from '../seeding/seedData';
import type { SeedSettings } from '../seeding/seedTypes';
import type { RuleMasks } from '../rules/lifeLikeRule';
import { brushFragmentShader } from '../shaders/brushFragment';
import { conwayFragmentShader } from '../shaders/conwayFragment';
import { copyFragmentShader } from '../shaders/copyFragment';
import { displayFragmentShader } from '../shaders/displayFragment';
import { fullscreenVertexShader } from '../shaders/fullscreenVertex';
import { previewOverlayFragmentShader } from '../shaders/previewOverlayFragment';
import { textureFragmentShader } from '../shaders/textureFragment';
import { trailFragmentShader } from '../shaders/trailFragment';

export type AutomataEngineOptions = {
  canvas: HTMLCanvasElement;
  cellSize: number;
  wrapGrid: boolean;
  ruleMasks: RuleMasks;
  visualSettings: EngineVisualSettings;
  seedSettings: SeedSettings;
  onGridMetricsChange?: (metrics: GridMetrics) => void;
  onViewportZoomChange?: (viewportZoom: number) => void;
};

export type EngineVisualSettings = {
  visualMode: number;
  backgroundColor: [number, number, number];
  decayAliveColor: [number, number, number];
  eventGradient: CompiledAgeGradient;
  monoColor: [number, number, number];
  neighborAliveColor: [number, number, number];
  neighborCountTarget: number;
  ageGradient: CompiledAgeGradient;
  ageLoop: boolean;
  decayGradient: CompiledAgeGradient;
  decayLoop: boolean;
  trailAmount: number;
};

export type GridMetrics = {
  columns: number;
  rows: number;
  cellSize: number;
};

export type ViewportPoint = {
  x: number;
  y: number;
};

export type BrushStamp = {
  shape: BrushShape;
  mask?: BrushMaskData | null;
  mode: BrushMode;
  x: number;
  y: number;
  size: number;
};

export type BrushMode = 'add' | 'erase';

export type PreviewOverlay = {
  visible: boolean;
  shape: BrushShape;
  mask?: BrushMaskData | null;
  x: number;
  y: number;
  size: number;
};

export class AutomataEngine {
  private static readonly MIN_VIEWPORT_ZOOM = 1;
  private static readonly MAX_VIEWPORT_ZOOM = 24;
  private static readonly VIEWPORT_ZOOM_STEP = 1.14;
  private readonly renderer: WebGLRenderer;
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly scene = new Scene();
  private readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly copyMaterial: ShaderMaterial;
  private readonly stepMaterial: ShaderMaterial;
  private readonly displayMaterial: ShaderMaterial;
  private readonly brushMaterial: ShaderMaterial;
  private readonly previewOverlayMaterial: ShaderMaterial;
  private readonly trailMaterial: ShaderMaterial;
  private readonly textureMaterial: ShaderMaterial;
  private readonly emptyMaskTexture: DataTexture;
  private readonly onGridMetricsChange?: (metrics: GridMetrics) => void;
  private readonly onViewportZoomChange?: (viewportZoom: number) => void;
  private wrapGrid: boolean;
  private ruleMasks: RuleMasks;
  private visualSettings: EngineVisualSettings;
  private seedSettings: SeedSettings;
  private targets: [WebGLRenderTarget, WebGLRenderTarget];
  private trailTargets: [WebGLRenderTarget, WebGLRenderTarget];
  private displayTarget: WebGLRenderTarget;
  private readTargetIndex = 0;
  private trailReadTargetIndex = 0;
  private readonly cellSize: number;
  private gridWidth = MINIMUM_GRID_CELLS;
  private gridHeight = MINIMUM_GRID_CELLS;
  private viewportZoom = AutomataEngine.MIN_VIEWPORT_ZOOM;
  private readonly viewportOrigin = new Vector2(0, 0);
  private previewMaskTexture: DataTexture | null = null;
  private previewMaskTextureKey: string | null = null;
  private previewOverlay: PreviewOverlay = {
    visible: false,
    shape: 'square',
    x: 0,
    y: 0,
    size: 1,
  };

  constructor({
    canvas,
    cellSize,
    wrapGrid,
    ruleMasks,
    visualSettings,
    seedSettings,
    onGridMetricsChange,
    onViewportZoomChange,
  }: AutomataEngineOptions) {
    this.cellSize = cellSize;
    this.wrapGrid = wrapGrid;
    this.ruleMasks = ruleMasks;
    this.visualSettings = visualSettings;
    this.seedSettings = seedSettings;
    this.onGridMetricsChange = onGridMetricsChange;
    this.onViewportZoomChange = onViewportZoomChange;
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x06070a, 1);
    this.emptyMaskTexture = createMaskTexture({
      width: 1,
      height: 1,
      data: new Uint8Array([0]),
      key: 'empty',
    });

    this.targets = [
      this.createTarget(this.gridWidth, this.gridHeight),
      this.createTarget(this.gridWidth, this.gridHeight),
    ];
    this.trailTargets = [
      this.createTarget(this.gridWidth, this.gridHeight),
      this.createTarget(this.gridWidth, this.gridHeight),
    ];
    this.displayTarget = this.createTarget(this.gridWidth, this.gridHeight);
    this.copyMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: copyFragmentShader,
      uniforms: {
        sourceTexture: { value: null as Texture | null },
      },
    });
    this.stepMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: conwayFragmentShader,
      uniforms: {
        stateTexture: { value: this.readTarget.texture },
        gridSize: { value: new Vector2(this.gridWidth, this.gridHeight) },
        wrapGrid: { value: this.wrapGrid },
        birthMask: { value: this.ruleMasks.birth },
        survivalMask: { value: this.ruleMasks.survival },
        ageStep: { value: this.visualSettings.ageGradient.ageStep },
        ageLoop: { value: this.visualSettings.ageLoop },
        decayStep: { value: this.visualSettings.decayGradient.ageStep },
        decayLoop: { value: this.visualSettings.decayLoop },
      },
    });
    this.displayMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: displayFragmentShader,
      uniforms: {
        stateTexture: { value: this.readTarget.texture },
        previousStateTexture: { value: this.writeTarget.texture },
        gridSize: { value: new Vector2(this.gridWidth, this.gridHeight) },
        wrapGrid: { value: this.wrapGrid },
        visualMode: { value: this.visualSettings.visualMode },
        backgroundColor: { value: createVector(this.visualSettings.backgroundColor) },
        decayAliveColor: { value: createVector(this.visualSettings.decayAliveColor) },
        eventColors: { value: createEventColorUniforms(this.visualSettings.eventGradient) },
        monoColor: { value: createVector(this.visualSettings.monoColor) },
        neighborAliveColor: { value: createVector(this.visualSettings.neighborAliveColor) },
        neighborCountTarget: { value: this.visualSettings.neighborCountTarget },
        ageColors: { value: createAgeColorUniforms(this.visualSettings.ageGradient) },
        agePositions: { value: createAgePositionUniforms(this.visualSettings.ageGradient) },
        ageStopCount: { value: this.visualSettings.ageGradient.colors.length },
        decayColors: { value: createAgeColorUniforms(this.visualSettings.decayGradient) },
        decayPositions: { value: createAgePositionUniforms(this.visualSettings.decayGradient) },
        decayStopCount: { value: this.visualSettings.decayGradient.colors.length },
      },
    });
    this.brushMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: brushFragmentShader,
      uniforms: {
        stateTexture: { value: this.readTarget.texture },
        brushMaskTexture: { value: this.emptyMaskTexture },
        gridSize: { value: new Vector2(this.gridWidth, this.gridHeight) },
        brushCenter: { value: new Vector2(0, 0) },
        brushMaskSize: { value: new Vector2(1, 1) },
        brushSize: { value: 1 },
        agePhase: { value: this.visualSettings.ageGradient.ageStep },
        brushMode: { value: 1 },
        brushShape: { value: 0 },
        brushUseMask: { value: 0 },
      },
    });
    this.previewOverlayMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: previewOverlayFragmentShader,
      uniforms: {
        sourceTexture: { value: this.trailReadTarget.texture },
        previewMaskTexture: { value: this.emptyMaskTexture },
        gridSize: { value: new Vector2(this.gridWidth, this.gridHeight) },
        previewCenter: { value: new Vector2(0, 0) },
        previewMaskSize: { value: new Vector2(1, 1) },
        previewSize: { value: 1 },
        previewShape: { value: 0 },
        previewUseMask: { value: 0 },
        viewportOrigin: { value: this.viewportOrigin.clone() },
        viewportZoom: { value: this.viewportZoom },
      },
    });
    this.trailMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: trailFragmentShader,
      uniforms: {
        currentTexture: { value: this.displayTarget.texture },
        previousTrailTexture: { value: this.trailReadTarget.texture },
        stateTexture: { value: this.readTarget.texture },
        backgroundColor: { value: createVector(this.visualSettings.backgroundColor) },
        trailAmount: { value: this.visualSettings.trailAmount },
      },
    });
    this.textureMaterial = new ShaderMaterial({
      vertexShader: fullscreenVertexShader,
      fragmentShader: textureFragmentShader,
      uniforms: {
        sourceTexture: { value: this.trailReadTarget.texture },
        viewportOrigin: { value: this.viewportOrigin.clone() },
        viewportZoom: { value: this.viewportZoom },
      },
    });

    this.mesh = new Mesh(new PlaneGeometry(2, 2), this.displayMaterial);
    this.scene.add(this.mesh);
    this.applySeed(this.seedSettings);
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) {
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);

    const nextWidth = Math.max(MINIMUM_GRID_CELLS, Math.ceil(width / this.cellSize));
    const nextHeight = Math.max(MINIMUM_GRID_CELLS, Math.ceil(height / this.cellSize));

    if (nextWidth !== this.gridWidth || nextHeight !== this.gridHeight) {
      this.resizeGrid(nextWidth, nextHeight);
      return;
    }

    this.render();
  }

  setWrapGrid(wrapGrid: boolean) {
    this.wrapGrid = wrapGrid;
    this.stepMaterial.uniforms.wrapGrid.value = wrapGrid;
    this.displayMaterial.uniforms.wrapGrid.value = wrapGrid;
    this.render();
  }

  setRuleMasks(ruleMasks: RuleMasks) {
    this.ruleMasks = ruleMasks;
    this.stepMaterial.uniforms.birthMask.value = ruleMasks.birth;
    this.stepMaterial.uniforms.survivalMask.value = ruleMasks.survival;
  }

  setVisualSettings(visualSettings: EngineVisualSettings) {
    this.visualSettings = visualSettings;
    this.stepMaterial.uniforms.ageStep.value = visualSettings.ageGradient.ageStep;
    this.stepMaterial.uniforms.ageLoop.value = visualSettings.ageLoop;
    this.stepMaterial.uniforms.decayStep.value = visualSettings.decayGradient.ageStep;
    this.stepMaterial.uniforms.decayLoop.value = visualSettings.decayLoop;
    this.displayMaterial.uniforms.visualMode.value = visualSettings.visualMode;
    this.displayMaterial.uniforms.backgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.displayMaterial.uniforms.decayAliveColor.value.copy(
      createVector(visualSettings.decayAliveColor),
    );
    this.displayMaterial.uniforms.eventColors.value = createEventColorUniforms(
      visualSettings.eventGradient,
    );
    this.displayMaterial.uniforms.monoColor.value.copy(createVector(visualSettings.monoColor));
    this.displayMaterial.uniforms.neighborAliveColor.value.copy(
      createVector(visualSettings.neighborAliveColor),
    );
    this.displayMaterial.uniforms.neighborCountTarget.value = visualSettings.neighborCountTarget;
    this.displayMaterial.uniforms.ageColors.value = createAgeColorUniforms(
      visualSettings.ageGradient,
    );
    this.displayMaterial.uniforms.agePositions.value = createAgePositionUniforms(
      visualSettings.ageGradient,
    );
    this.displayMaterial.uniforms.ageStopCount.value = visualSettings.ageGradient.colors.length;
    this.displayMaterial.uniforms.decayColors.value = createAgeColorUniforms(
      visualSettings.decayGradient,
    );
    this.displayMaterial.uniforms.decayPositions.value = createAgePositionUniforms(
      visualSettings.decayGradient,
    );
    this.displayMaterial.uniforms.decayStopCount.value =
      visualSettings.decayGradient.colors.length;
    this.trailMaterial.uniforms.trailAmount.value = visualSettings.trailAmount;

    if (
      !areColorsEqual(
        this.trailMaterial.uniforms.backgroundColor.value,
        visualSettings.backgroundColor,
      )
    ) {
      this.clearTrailTargets();
    }

    this.trailMaterial.uniforms.backgroundColor.value.copy(
      createVector(visualSettings.backgroundColor),
    );
    this.render();
  }

  applySeed(seedSettings = this.seedSettings) {
    this.seedSettings = seedSettings;
    this.clearStateTarget(this.writeTarget);
    const seed = createSeedData({
      ageStep: this.visualSettings.ageGradient.ageStep,
      bounds: {
        x: 0,
        y: 0,
        width: this.gridWidth,
        height: this.gridHeight,
      },
      gridMetrics: {
        columns: this.gridWidth,
        rows: this.gridHeight,
        cellSize: this.cellSize,
      },
      settings: this.seedSettings,
    });
    const seedTexture = new DataTexture(
      seed,
      this.gridWidth,
      this.gridHeight,
      RGBAFormat,
      UnsignedByteType,
    );
    seedTexture.magFilter = NearestFilter;
    seedTexture.minFilter = NearestFilter;
    seedTexture.needsUpdate = true;

    this.copyMaterial.uniforms.sourceTexture.value = seedTexture;
    this.mesh.material = this.copyMaterial;
    this.renderer.setRenderTarget(this.readTarget);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    seedTexture.dispose();
    this.clearTrailTargets();
    this.render();
  }

  paintBrush({ shape, mask, mode, x, y, size }: BrushStamp) {
    if (size <= 0) {
      return;
    }

    if (shape === 'custom' && !mask) {
      return;
    }

    const brushX = Math.min(this.gridWidth - 1, Math.max(0, Math.floor(x)));
    const brushY = Math.min(this.gridHeight - 1, Math.max(0, Math.floor(y)));
    const maskTexture = mask ? createMaskTexture(mask) : null;

    this.brushMaterial.uniforms.stateTexture.value = this.readTarget.texture;
    this.brushMaterial.uniforms.brushMaskTexture.value = maskTexture ?? this.emptyMaskTexture;
    this.brushMaterial.uniforms.gridSize.value.set(this.gridWidth, this.gridHeight);
    this.brushMaterial.uniforms.brushCenter.value.set(brushX, brushY);
    this.brushMaterial.uniforms.brushMaskSize.value.set(mask?.width ?? 1, mask?.height ?? 1);
    this.brushMaterial.uniforms.brushSize.value = Math.max(1, Math.floor(size));
    this.brushMaterial.uniforms.agePhase.value = this.visualSettings.ageGradient.ageStep;
    this.brushMaterial.uniforms.brushMode.value = mode === 'erase' ? 0 : 1;
    this.brushMaterial.uniforms.brushShape.value = brushShapeToUniform(shape);
    this.brushMaterial.uniforms.brushUseMask.value = mask ? 1 : 0;
    this.mesh.material = this.brushMaterial;
    this.renderer.setRenderTarget(this.writeTarget);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    maskTexture?.dispose();
    this.readTargetIndex = 1 - this.readTargetIndex;
    this.render();
  }

  setPreviewOverlay(previewOverlay: PreviewOverlay) {
    this.previewOverlay = {
      visible: previewOverlay.visible,
      shape: previewOverlay.shape,
      mask: previewOverlay.mask,
      x: Math.min(this.gridWidth - 1, Math.max(0, Math.floor(previewOverlay.x))),
      y: Math.min(this.gridHeight - 1, Math.max(0, Math.floor(previewOverlay.y))),
      size: Math.max(1, Math.floor(previewOverlay.size)),
    };
    this.setPreviewMaskTexture(previewOverlay.mask ?? null);
    this.render();
  }

  zoomViewportAt(point: ViewportPoint, direction: number) {
    if (direction === 0) {
      return;
    }

    const zoomFactor = direction > 0
      ? AutomataEngine.VIEWPORT_ZOOM_STEP
      : 1 / AutomataEngine.VIEWPORT_ZOOM_STEP;
    const nextZoom = clamp(
      this.viewportZoom * zoomFactor,
      AutomataEngine.MIN_VIEWPORT_ZOOM,
      AutomataEngine.MAX_VIEWPORT_ZOOM,
    );

    this.setViewportZoom(nextZoom, point);
  }

  setViewportZoom(viewportZoom: number, anchor: ViewportPoint = { x: 0.5, y: 0.5 }) {
    const nextZoom = clamp(
      viewportZoom,
      AutomataEngine.MIN_VIEWPORT_ZOOM,
      AutomataEngine.MAX_VIEWPORT_ZOOM,
    );

    if (nextZoom === this.viewportZoom) {
      return;
    }

    const screenUv = normalizeViewportPoint(anchor);
    const previousWorldUv = this.screenToWorldUv(screenUv);

    this.viewportZoom = nextZoom;
    this.viewportOrigin.copy(
      previousWorldUv.sub(screenUv.clone().multiplyScalar(this.visibleViewportSize)),
    );
    this.clampViewportOrigin();
    this.syncViewportUniforms();
    this.onViewportZoomChange?.(this.viewportZoom);
    this.render();
  }

  panViewportBy(delta: ViewportPoint) {
    if (this.viewportZoom <= AutomataEngine.MIN_VIEWPORT_ZOOM) {
      return;
    }

    const visibleSize = this.visibleViewportSize;

    this.viewportOrigin.x -= delta.x * visibleSize;
    this.viewportOrigin.y -= delta.y * visibleSize;
    this.clampViewportOrigin();
    this.syncViewportUniforms();
    this.render();
  }

  getCellFromViewportPoint(point: ViewportPoint) {
    const worldUv = this.screenToWorldUv(normalizeViewportPoint(point));

    if (worldUv.x < 0 || worldUv.x > 1 || worldUv.y < 0 || worldUv.y > 1) {
      return null;
    }

    return {
      x: Math.min(this.gridWidth - 1, Math.max(0, Math.floor(worldUv.x * this.gridWidth))),
      y: Math.min(this.gridHeight - 1, Math.max(0, Math.floor(worldUv.y * this.gridHeight))),
    };
  }

  clear() {
    this.clearStateTarget(this.readTarget);
    this.clearStateTarget(this.writeTarget);
    this.clearTrailTargets();
    this.render();
  }

  step() {
    this.stepMaterial.uniforms.stateTexture.value = this.readTarget.texture;
    this.mesh.material = this.stepMaterial;
    this.renderer.setRenderTarget(this.writeTarget);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.readTargetIndex = 1 - this.readTargetIndex;
    this.render();
  }

  render() {
    this.displayMaterial.uniforms.stateTexture.value = this.readTarget.texture;
    this.displayMaterial.uniforms.previousStateTexture.value = this.writeTarget.texture;
    this.mesh.material = this.displayMaterial;
    this.renderer.setRenderTarget(this.displayTarget);
    this.renderer.render(this.scene, this.camera);

    this.trailMaterial.uniforms.currentTexture.value = this.displayTarget.texture;
    this.trailMaterial.uniforms.previousTrailTexture.value = this.trailReadTarget.texture;
    this.trailMaterial.uniforms.stateTexture.value = this.readTarget.texture;
    this.mesh.material = this.trailMaterial;
    this.renderer.setRenderTarget(this.trailWriteTarget);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.trailReadTargetIndex = 1 - this.trailReadTargetIndex;

    this.textureMaterial.uniforms.sourceTexture.value = this.trailReadTarget.texture;
    this.syncViewportUniforms();
    this.mesh.material = this.textureMaterial;
    this.renderer.render(this.scene, this.camera);

    if (this.previewOverlay.visible) {
      this.previewOverlayMaterial.uniforms.sourceTexture.value = this.trailReadTarget.texture;
      this.previewOverlayMaterial.uniforms.gridSize.value.set(this.gridWidth, this.gridHeight);
      this.previewOverlayMaterial.uniforms.previewCenter.value.set(
        this.previewOverlay.x,
        this.previewOverlay.y,
      );
      this.previewOverlayMaterial.uniforms.previewMaskTexture.value =
        this.previewMaskTexture ?? this.emptyMaskTexture;
      this.previewOverlayMaterial.uniforms.previewMaskSize.value.set(
        this.previewOverlay.mask?.width ?? 1,
        this.previewOverlay.mask?.height ?? 1,
      );
      this.previewOverlayMaterial.uniforms.previewSize.value = this.previewOverlay.size;
      this.previewOverlayMaterial.uniforms.previewShape.value = brushShapeToUniform(
        this.previewOverlay.shape,
      );
      this.previewOverlayMaterial.uniforms.previewUseMask.value = this.previewOverlay.mask ? 1 : 0;
      this.syncViewportUniforms();
      this.mesh.material = this.previewOverlayMaterial;
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    this.targets.forEach((target) => target.dispose());
    this.trailTargets.forEach((target) => target.dispose());
    this.displayTarget.dispose();
    this.copyMaterial.dispose();
    this.stepMaterial.dispose();
    this.displayMaterial.dispose();
    this.brushMaterial.dispose();
    this.previewOverlayMaterial.dispose();
    this.emptyMaskTexture.dispose();
    this.previewMaskTexture?.dispose();
    this.trailMaterial.dispose();
    this.textureMaterial.dispose();
    this.mesh.geometry.dispose();
    this.renderer.dispose();
  }

  private resizeGrid(width: number, height: number) {
    this.targets.forEach((target) => target.dispose());
    this.trailTargets.forEach((target) => target.dispose());
    this.displayTarget.dispose();
    this.gridWidth = width;
    this.gridHeight = height;
    this.readTargetIndex = 0;
    this.trailReadTargetIndex = 0;
    this.targets = [this.createTarget(width, height), this.createTarget(width, height)];
    this.trailTargets = [this.createTarget(width, height), this.createTarget(width, height)];
    this.displayTarget = this.createTarget(width, height);
    this.stepMaterial.uniforms.gridSize.value.set(width, height);
    this.displayMaterial.uniforms.gridSize.value.set(width, height);
    this.brushMaterial.uniforms.gridSize.value.set(width, height);
    this.previewOverlayMaterial.uniforms.gridSize.value.set(width, height);
    this.clampViewportOrigin();
    this.syncViewportUniforms();
    this.emitGridMetrics();
    this.applySeed(this.seedSettings);
  }

  getGridMetrics() {
    return {
      columns: this.gridWidth,
      rows: this.gridHeight,
      cellSize: this.cellSize,
    };
  }

  private emitGridMetrics() {
    this.onGridMetricsChange?.({
      columns: this.gridWidth,
      rows: this.gridHeight,
      cellSize: this.cellSize,
    });
  }

  private createTarget(width: number, height: number) {
    return new WebGLRenderTarget(width, height, {
      format: RGBAFormat,
      type: UnsignedByteType,
      magFilter: NearestFilter,
      minFilter: NearestFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });
  }

  private get readTarget() {
    return this.targets[this.readTargetIndex];
  }

  private get writeTarget() {
    return this.targets[1 - this.readTargetIndex];
  }

  private get trailReadTarget() {
    return this.trailTargets[this.trailReadTargetIndex];
  }

  private get trailWriteTarget() {
    return this.trailTargets[1 - this.trailReadTargetIndex];
  }

  private clearTrailTargets() {
    const previousClearColor = this.renderer.getClearColor(new Color());
    const previousClearAlpha = this.renderer.getClearAlpha();
    const [red, green, blue] = this.visualSettings.backgroundColor;

    this.renderer.setClearColor(new Color(red, green, blue), 1);
    this.trailTargets.forEach((target) => {
      this.renderer.setRenderTarget(target);
      this.renderer.clear();
    });
    this.renderer.setRenderTarget(null);
    this.renderer.setClearColor(previousClearColor, previousClearAlpha);
    this.trailReadTargetIndex = 0;
  }

  private clearStateTarget(target: WebGLRenderTarget) {
    const previousClearColor = this.renderer.getClearColor(new Color());
    const previousClearAlpha = this.renderer.getClearAlpha();

    this.renderer.setClearColor(0x000000, 1);
    this.renderer.setRenderTarget(target);
    this.renderer.clear();
    this.renderer.setRenderTarget(null);
    this.renderer.setClearColor(previousClearColor, previousClearAlpha);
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

  private screenToWorldUv(screenUv: Vector2) {
    return this.viewportOrigin.clone().add(
      screenUv.clone().multiplyScalar(this.visibleViewportSize),
    );
  }

  private clampViewportOrigin() {
    const maxOrigin = 1 - this.visibleViewportSize;

    this.viewportOrigin.set(
      clamp(this.viewportOrigin.x, 0, maxOrigin),
      clamp(this.viewportOrigin.y, 0, maxOrigin),
    );
  }

  private syncViewportUniforms() {
    this.textureMaterial.uniforms.viewportOrigin.value.copy(this.viewportOrigin);
    this.textureMaterial.uniforms.viewportZoom.value = this.viewportZoom;
    this.previewOverlayMaterial.uniforms.viewportOrigin.value.copy(this.viewportOrigin);
    this.previewOverlayMaterial.uniforms.viewportZoom.value = this.viewportZoom;
  }

  private get visibleViewportSize() {
    return 1 / this.viewportZoom;
  }
}

function createVector(color: [number, number, number]) {
  return new Vector3(color[0], color[1], color[2]);
}

function areColorsEqual(vector: Vector3, color: [number, number, number]) {
  return vector.x === color[0] && vector.y === color[1] && vector.z === color[2];
}

function createAgeColorUniforms(gradient: CompiledAgeGradient) {
  return padUniformArray(
    gradient.colors.map((color) => createVector(color)),
    () => new Vector3(1, 1, 1),
  );
}

function createAgePositionUniforms(gradient: CompiledAgeGradient) {
  return padUniformArray(gradient.positions, () => 1);
}

function createEventColorUniforms(gradient: CompiledAgeGradient) {
  return Array.from({ length: 4 }, (_, index) =>
    createVector(gradient.colors[index] ?? [1, 1, 1]),
  );
}

function brushShapeToUniform(shape: BrushShape) {
  switch (shape) {
    case 'diamond':
      return 1;
    case 'circle':
      return 2;
    case 'custom':
      return 0;
    case 'square':
    default:
      return 0;
  }
}

function createMaskTexture(mask: BrushMaskData) {
  const textureData = new Uint8Array(mask.width * mask.height * 4);

  for (let index = 0; index < mask.data.length; index += 1) {
    const textureIndex = index * 4;
    const value = mask.data[index];

    textureData[textureIndex] = value;
    textureData[textureIndex + 1] = value;
    textureData[textureIndex + 2] = value;
    textureData[textureIndex + 3] = 255;
  }

  const texture = new DataTexture(
    textureData,
    mask.width,
    mask.height,
    RGBAFormat,
    UnsignedByteType,
  );
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.needsUpdate = true;

  return texture;
}

function normalizeViewportPoint(point: ViewportPoint) {
  return new Vector2(clamp(point.x, 0, 1), clamp(point.y, 0, 1));
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function padUniformArray<T>(values: T[], createFallback: () => T) {
  return Array.from({ length: MAX_AGE_GRADIENT_STOPS }, (_, index) =>
    values[index] ?? createFallback(),
  );
}
