import {
  Color,
  type ColorRepresentation,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  type Texture,
  WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';
import type { DisplayMode } from '../../../constants/displayModes';
import { DEFAULT_SCENE_BLACK_BACKGROUND, type SceneForm } from '../../../constants/scene';
import type { CameraNavigationSettings, CameraProjection, SceneCameraView } from '../../../constants/camera';
import type { PlaneCameraFrame } from '../../camera/cameraFraming';
import type { SceneCameraPoses } from '../../camera/sceneCameraPose';
import type {
  EngineRegionOverlaySettings,
  EngineRuleSplitSettings,
  EngineVisualSettings,
  PlanetViewSettings,
} from '../engineTypes';
import { PlanetPresenter } from './PlanetPresenter';
import { SurfacePresenter } from './SurfacePresenter';
import { resolveSceneBackground } from './sceneBackground';

export class EngineResources {
  readonly renderer: WebGLRenderer;
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly scene = new Scene();
  private readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly planetPresenter: PlanetPresenter;
  private readonly initialCameraPoses: SceneCameraPoses;
  private surfacePresenter: SurfacePresenter | null = null;
  private displayMode: DisplayMode;
  private sceneForm: SceneForm;
  private sceneBlackBackground = DEFAULT_SCENE_BLACK_BACKGROUND;
  private previewActive = false;
  private cameraNavigation: CameraNavigationSettings;
  private width = 1;
  private height = 1;

  constructor(
    canvas: HTMLCanvasElement,
    initialMaterial: ShaderMaterial,
    planetViewSettings: PlanetViewSettings,
    displayMode: DisplayMode,
    sceneForm: SceneForm,
    cameraNavigation: CameraNavigationSettings,
    projection: CameraProjection,
    cameraPoses: SceneCameraPoses = {},
  ) {
    this.displayMode = displayMode;
    this.sceneForm = sceneForm;
    this.cameraNavigation = cameraNavigation;
    this.initialCameraPoses = cameraPoses;
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x06070a, 1);

    this.mesh = new Mesh(new PlaneGeometry(2, 2), initialMaterial);
    this.scene.add(this.mesh);
    this.planetPresenter = new PlanetPresenter(
      canvas, planetViewSettings, 'flat', cameraNavigation, projection, cameraPoses.planet,
    );
    this.syncControllers();
  }

  setSize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.planetPresenter.setSize(width, height);
    this.surfacePresenter?.setSize(width, height);
  }

  renderMaterial(material: ShaderMaterial, target: WebGLRenderTarget | null = null) {
    this.mesh.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.scene, this.camera);
  }

  renderOverlayMaterial(material: ShaderMaterial) {
    const previousAutoClear = this.renderer.autoClear;

    this.renderer.autoClear = false;
    this.renderMaterial(material);
    this.renderer.autoClear = previousAutoClear;
  }

  renderPlanetTexture(
    texture: Texture,
    regionOverlaySettings: EngineRegionOverlaySettings,
    split: EngineRuleSplitSettings,
    gridWidth: number,
    gridHeight: number,
    state: Texture,
    visual: EngineVisualSettings,
  ) {
    if (!visual.planetPlain) {
      this.planetPresenter.renderSurface(
        this.renderer, state, texture, gridWidth, gridHeight, visual, split, regionOverlaySettings,
        this.sceneBlackBackground,
      );
      return;
    }
    this.planetPresenter.render(
      this.renderer,
      texture,
      regionOverlaySettings,
      split.selector,
      gridWidth,
      gridHeight,
      resolveSceneBackground(visual.backgroundColor, this.sceneBlackBackground),
    );
  }

  setPlanetViewSettings(planetViewSettings: PlanetViewSettings) {
    this.planetPresenter.setPlanetViewSettings(planetViewSettings);
  }

  setSceneBlackBackground(blackBackground: boolean) {
    this.sceneBlackBackground = blackBackground;
  }

  setPlanetPlain(plain: boolean) {
    if (plain) this.planetPresenter.releaseSurfaceResources();
  }

  setDisplayMode(displayMode: DisplayMode) {
    this.displayMode = displayMode;
    this.syncControllers();
  }

  setSceneForm(form: SceneForm) {
    this.sceneForm = form;
    if (form === 'planet') this.surfacePresenter?.releaseSurfaceResources();
    else this.planetPresenter.releaseSurfaceResources();
    this.syncControllers();
  }

  setPreviewActive(active: boolean) {
    this.previewActive = active;
    this.syncControllers();
  }

  setCameraProjection(projection: CameraProjection) {
    this.planetPresenter.setCameraProjection(projection);
  }

  private syncControllers() {
    const spatial = this.displayMode === 'spatial' && !this.previewActive;
    this.planetPresenter.setDisplayMode(spatial && this.sceneForm === 'planet' ? 'spatial' : 'flat');
    this.surfacePresenter?.setDisplayMode(spatial && this.sceneForm === 'plane' ? 'spatial' : 'flat');
  }

  renderSurfaceTexture(
    state: Texture,
    colors: Texture,
    width: number,
    height: number,
    visual: EngineVisualSettings,
    split: EngineRuleSplitSettings,
    overlay: EngineRegionOverlaySettings,
    framing: PlaneCameraFrame,
  ) {
    if (!this.surfacePresenter) {
      this.surfacePresenter = new SurfacePresenter(
        this.renderer.domElement,
        split,
        'flat',
        this.cameraNavigation,
        this.initialCameraPoses.plane,
      );
      this.surfacePresenter.setSize(this.width, this.height);
      this.syncControllers();
    }
    this.surfacePresenter.render(
      this.renderer, state, colors, width, height, visual, split, overlay,
      this.sceneBlackBackground, framing,
    );
  }

  applySceneCameraView(view: SceneCameraView, framing: PlaneCameraFrame) {
    if (this.sceneForm === 'planet') {
      if (view === 'reset') this.planetPresenter.resetCamera();
    } else {
      this.surfacePresenter?.applyCameraView(view, framing);
    }
  }

  captureSceneCameraPoses(): SceneCameraPoses {
    return {
      plane: this.surfacePresenter?.captureCameraPose() ?? this.initialCameraPoses.plane,
      planet: this.planetPresenter.captureCameraPose() ?? this.initialCameraPoses.planet,
    };
  }

  invalidateSurfacePresentation() {
    this.surfacePresenter?.invalidatePresentation();
    this.planetPresenter.invalidatePresentation();
  }

  setCameraNavigation(settings: CameraNavigationSettings) {
    this.cameraNavigation = settings;
    this.planetPresenter.setCameraNavigation(settings);
    this.surfacePresenter?.setCameraNavigation(settings);
  }

  updateSceneCamera(deltaSeconds: number) {
    if (this.previewActive) return false;
    return this.sceneForm === 'planet'
      ? this.planetPresenter.update(deltaSeconds)
      : this.surfacePresenter?.updateCamera(deltaSeconds) ?? false;
  }

  clearTarget(target: WebGLRenderTarget, color: ColorRepresentation) {
    const previousClearColor = this.renderer.getClearColor(new Color());
    const previousClearAlpha = this.renderer.getClearAlpha();

    this.renderer.setClearColor(color, 1);
    this.renderer.setRenderTarget(target);
    this.renderer.clear();
    this.renderer.setRenderTarget(null);
    this.renderer.setClearColor(previousClearColor, previousClearAlpha);
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.planetPresenter.dispose();
    this.surfacePresenter?.dispose();
    this.renderer.dispose();
  }
}
