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
import type { CameraNavigationSettings } from '../../../constants/camera';
import type { RuleSplitSelector } from '../../rules/ruleSplit';
import type {
  EngineRegionOverlaySettings,
  EngineRuleSplitSettings,
  EngineVisualSettings,
  PlanetViewSettings,
} from '../engineTypes';
import { PlanetPresenter } from './PlanetPresenter';
import { LandscapePresenter } from './LandscapePresenter';

export class EngineResources {
  readonly renderer: WebGLRenderer;
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly scene = new Scene();
  private readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly planetPresenter: PlanetPresenter;
  private landscapePresenter: LandscapePresenter | null = null;
  private displayMode: DisplayMode;
  private cameraNavigation: CameraNavigationSettings;
  private width = 1;
  private height = 1;

  constructor(
    canvas: HTMLCanvasElement,
    initialMaterial: ShaderMaterial,
    planetViewSettings: PlanetViewSettings,
    displayMode: DisplayMode,
    cameraNavigation: CameraNavigationSettings,
  ) {
    this.displayMode = displayMode;
    this.cameraNavigation = cameraNavigation;
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x06070a, 1);

    this.mesh = new Mesh(new PlaneGeometry(2, 2), initialMaterial);
    this.scene.add(this.mesh);
    this.planetPresenter = new PlanetPresenter(canvas, planetViewSettings, displayMode);
  }

  setSize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.planetPresenter.setSize(width, height);
    this.landscapePresenter?.setSize(width, height);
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
    ruleSplitSelector: RuleSplitSelector,
    gridWidth: number,
    gridHeight: number,
    advanceAnimation = true,
  ) {
    this.planetPresenter.render(
      this.renderer,
      texture,
      regionOverlaySettings,
      ruleSplitSelector,
      gridWidth,
      gridHeight,
      advanceAnimation,
    );
  }

  setPlanetViewSettings(planetViewSettings: PlanetViewSettings) {
    this.planetPresenter.setPlanetViewSettings(planetViewSettings);
  }

  setDisplayMode(displayMode: DisplayMode) {
    this.displayMode = displayMode;
    this.planetPresenter.setDisplayMode(displayMode);
    this.landscapePresenter?.setDisplayMode(displayMode);
  }

  renderLandscapeTexture(
    state: Texture,
    colors: Texture,
    width: number,
    height: number,
    visual: EngineVisualSettings,
    split: EngineRuleSplitSettings,
    overlay: EngineRegionOverlaySettings,
  ) {
    if (!this.landscapePresenter) {
      this.landscapePresenter = new LandscapePresenter(
        this.renderer.domElement,
        split,
        this.displayMode,
        this.cameraNavigation,
      );
      this.landscapePresenter.setSize(this.width, this.height);
    }
    this.landscapePresenter.render(this.renderer, state, colors, width, height, visual, split, overlay);
  }

  resetLandscapeCamera() {
    this.landscapePresenter?.resetCamera();
  }

  invalidateLandscapeShadows() {
    this.landscapePresenter?.invalidateShadows();
  }

  setCameraNavigation(settings: CameraNavigationSettings) {
    this.cameraNavigation = settings;
    this.landscapePresenter?.setCameraNavigation(settings);
  }

  updateLandscapeCamera(deltaSeconds: number) {
    return this.landscapePresenter?.updateCamera(deltaSeconds) ?? false;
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
    this.landscapePresenter?.dispose();
    this.renderer.dispose();
  }
}
