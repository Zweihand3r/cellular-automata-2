import {
  Color,
  LinearFilter,
  MathUtils,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  SphereGeometry,
  type Texture,
  type WebGLRenderer,
  WebGLRenderTarget,
  Vector2,
  Vector3,
} from 'three';
import { SceneCameraController } from '../controls/SceneCameraController';
import type { CameraNavigationSettings, CameraProjection } from '../../../constants/camera';
import type { SceneCameraPose } from '../../camera/sceneCameraPose';
import type { DisplayMode } from '../../../constants/displayModes';
import type { RuleSplitSelector } from '../../rules/ruleSplit';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';
import { fullscreenVertexShader } from '../../shaders/fullscreenVertex';
import {
  planetTextureVertexShader,
  planetTextureFragmentShader,
  planetMoodFragmentShader,
  planetAtmosphereVertexShader,
  atmosphereFragmentShader,
  createPlanetMoodAverageFragmentShader,
  getPlanetRegionFragmentShader,
} from '../../shaders/planet';
import type {
  EngineRegionOverlaySettings,
  EngineRuleSplitSettings,
  EngineVisualSettings,
  PlanetViewSettings,
} from '../engineTypes';
import {
  PLANET_ATMOSPHERE_QUAD_SIZE,
  PLANET_BLACK_BACKGROUND_COLOR,
  SCENE_CLAY_COLOR,
} from '../../../constants/scene';
import { hexToRgb } from '../../../constants/visualPresets';
import { PlanetSurface, getPlanetSurfaceRadius } from './PlanetSurface';
import {
  applyRuleSplitSelectorUniforms,
  createRuleSplitSelectorMaterialUniforms,
} from './ruleSplitUniforms';

const VISIBLE_TEXTURE_SIZE = 128;
const MOOD_GRID_SIZE = 12;
const MOOD_TILE_SAMPLE_COUNT = 6;
const MOOD_CAMERA_DISTANCE = 4.8;
const CLAY_COLOR = hexToRgb(SCENE_CLAY_COLOR);

export class PlanetPresenter {
  private readonly scene = new Scene();
  private readonly moodScene = new Scene();
  private readonly averageScene = new Scene();
  private readonly averageCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly moodCamera = new PerspectiveCamera(38, 1, 0.1, 10);
  private readonly cameraController: SceneCameraController;
  private readonly material = createPlanetTextureMaterial();
  private regionMaterial: ShaderMaterial | null = null;
  private readonly moodMaterial = createPlanetTextureMaterial(planetMoodFragmentShader);
  private readonly visibleTarget = createLinearRenderTarget(
    VISIBLE_TEXTURE_SIZE,
    VISIBLE_TEXTURE_SIZE,
  );
  private readonly moodTarget = createLinearRenderTarget(MOOD_GRID_SIZE, MOOD_GRID_SIZE);
  private readonly moodAverageMaterial = new ShaderMaterial({
    vertexShader: fullscreenVertexShader,
    fragmentShader: createPlanetMoodAverageFragmentShader(MOOD_GRID_SIZE, MOOD_TILE_SAMPLE_COUNT),
    uniforms: {
      visibleTexture: { value: this.visibleTarget.texture },
    },
  });
  private readonly moodAverageQuad: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly atmosphereMaterial = new ShaderMaterial({
    vertexShader: planetAtmosphereVertexShader,
    fragmentShader: atmosphereFragmentShader,
    uniforms: {
      atmosphereMode: { value: 1 },
      moodTexture: { value: this.moodTarget.texture },
    },
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  private readonly mesh: Mesh<SphereGeometry, ShaderMaterial>;
  private readonly moodMesh: Mesh<SphereGeometry, ShaderMaterial>;
  private readonly atmosphereMesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private planetViewSettings: PlanetViewSettings;
  private displayMode: DisplayMode;
  private rotationY = -0.35;
  private raisedSurface: PlanetSurface | null = null;
  private projection: CameraProjection = 'perspective';
  private maximumDisplacement = 0;
  private readonly previousClearColor = new Color();
  private readonly backgroundColor = new Color();

  constructor(
    canvas: HTMLCanvasElement,
    planetViewSettings: PlanetViewSettings,
    displayMode: DisplayMode,
    navigation: CameraNavigationSettings,
    projection: CameraProjection,
    cameraPose?: SceneCameraPose,
  ) {
    this.planetViewSettings = planetViewSettings;
    this.displayMode = displayMode;
    this.cameraController = new SceneCameraController(canvas, displayMode, navigation, 'planet', cameraPose);
    this.setCameraProjection(projection);
    this.syncAtmosphereMode();
    this.mesh = new Mesh(new SphereGeometry(1, 96, 48), this.material);
    this.moodMesh = new Mesh(new SphereGeometry(1, 96, 48), this.moodMaterial);
    this.mesh.renderOrder = 1;
    this.atmosphereMesh = new Mesh(
      new PlaneGeometry(PLANET_ATMOSPHERE_QUAD_SIZE, PLANET_ATMOSPHERE_QUAD_SIZE),
      this.atmosphereMaterial,
    );
    this.atmosphereMesh.renderOrder = 0;
    this.moodAverageQuad = new Mesh(new PlaneGeometry(2, 2), this.moodAverageMaterial);
    this.applyRotation();
    this.scene.add(this.atmosphereMesh);
    this.scene.add(this.mesh);
    this.moodScene.add(this.moodMesh);
    this.averageScene.add(this.moodAverageQuad);
  }

  setSize(width: number, height: number) {
    this.cameraController.setSize(width, height);
  }

  setCameraNavigation(settings: CameraNavigationSettings) {
    this.cameraController.setNavigation(settings);
  }

  setCameraProjection(projection: CameraProjection) {
    this.projection = projection;
    this.cameraController.setScene(2, 2, this.maximumDisplacement, projection);
  }

  resetCamera() {
    this.cameraController.reset();
  }

  captureCameraPose() {
    return this.cameraController.capturePose();
  }

  update(deltaSeconds: number) {
    if (this.displayMode !== 'spatial') return false;
    const cameraChanged = this.cameraController.update(deltaSeconds);
    const spinning = deltaSeconds > 0 && this.planetViewSettings.spinRpm > 0;
    if (spinning) {
      this.rotationY += this.planetViewSettings.spinRpm * Math.PI * 2 * deltaSeconds / 60;
      this.applyRotation();
    }
    return cameraChanged || spinning;
  }

  render(
    renderer: WebGLRenderer,
    texture: Texture,
    regionOverlaySettings: EngineRegionOverlaySettings,
    ruleSplitSelector: RuleSplitSelector,
    gridWidth: number,
    gridHeight: number,
    background: EngineVisualSettings['backgroundColor'],
  ) {
    this.releaseSurfaceResources();
    const surfaceMaterial = regionOverlaySettings.visible
      ? this.getRegionMaterial(ruleSplitSelector)
      : this.material;

    surfaceMaterial.uniforms.planetTexture.value = texture;
    this.mesh.material = surfaceMaterial;

    if (regionOverlaySettings.visible) {
      surfaceMaterial.uniforms.gridSize.value.set(gridWidth, gridHeight);
      surfaceMaterial.uniforms.regionAColor.value.set(
        ...regionOverlaySettings.regionAColor,
      );
      surfaceMaterial.uniforms.regionBColor.value.set(
        ...regionOverlaySettings.regionBColor,
      );
    }

    this.moodMaterial.uniforms.planetTexture.value = texture;
    this.present(renderer, background);
  }

  renderSurface(
    renderer: WebGLRenderer,
    state: Texture,
    colors: Texture,
    width: number,
    height: number,
    visual: EngineVisualSettings,
    split: EngineRuleSplitSettings,
    overlay: EngineRegionOverlaySettings,
  ) {
    const type = visual.surfaceType;
    if (this.raisedSurface?.type !== type) {
      this.releaseSurfaceResources();
      this.raisedSurface = new PlanetSurface(split, width, height, type);
      this.scene.add(this.raisedSurface.surface);
      this.moodScene.add(this.raisedSurface.mood);
      this.applyRotation();
    }
    this.mesh.visible = this.moodMesh.visible = false;
    const radius = getPlanetSurfaceRadius(height, visual);
    if (this.maximumDisplacement !== radius - 1 || this.projection !== visual.sceneCameraProjection) {
      this.maximumDisplacement = radius - 1;
      this.setCameraProjection(visual.sceneCameraProjection);
    }
    this.cameraController.camera.updateMatrixWorld();
    this.raisedSurface.surface.updateMatrixWorld();
    this.raisedSurface.update(renderer, state, colors, width, height, visual, split, overlay, this.cameraController.camera, radius);
    this.atmosphereMesh.scale.setScalar(radius);
    const background = visual.sceneClayEnabled && visual.outputMode !== 'state-texture'
      ? CLAY_COLOR : visual.backgroundColor;
    this.present(renderer, background);
  }

  invalidatePresentation() {
    this.raisedSurface?.invalidate();
  }

  releaseSurfaceResources() {
    if (!this.raisedSurface) return;
    this.raisedSurface.surface.removeFromParent();
    this.raisedSurface.mood.removeFromParent();
    this.raisedSurface.dispose();
    this.raisedSurface = null;
    this.mesh.visible = this.moodMesh.visible = true;
    this.maximumDisplacement = 0;
    this.atmosphereMesh.scale.setScalar(1);
    this.setCameraProjection(this.projection);
  }

  private present(renderer: WebGLRenderer, background: EngineVisualSettings['backgroundColor']) {
    const camera = this.cameraController.camera;
    camera.updateMatrixWorld();
    this.atmosphereMesh.quaternion.copy(camera.quaternion);
    this.atmosphereMesh.visible = this.planetViewSettings.atmosphereMode !== 'none';
    if (this.atmosphereMesh.visible) this.renderMoodTexture(renderer);
    renderer.getClearColor(this.previousClearColor);
    const alpha = renderer.getClearAlpha();
    if (this.planetViewSettings.blackBackground) {
      this.backgroundColor.setHex(PLANET_BLACK_BACKGROUND_COLOR);
    } else {
      this.backgroundColor.setRGB(...background, SRGBColorSpace);
    }
    renderer.setRenderTarget(null);
    renderer.setClearColor(this.backgroundColor, 1);
    try {
      renderer.clear();
      renderer.render(this.scene, camera);
      this.cameraController.markPresented();
    } finally {
      renderer.setClearColor(this.previousClearColor, alpha);
    }
  }

  setDisplayMode(displayMode: DisplayMode) {
    this.displayMode = displayMode;
    this.cameraController.setDisplayMode(displayMode);
  }

  setPlanetViewSettings(planetViewSettings: PlanetViewSettings) {
    this.planetViewSettings = planetViewSettings;
    this.syncAtmosphereMode();
    this.applyRotation();
  }

  dispose() {
    this.releaseSurfaceResources();
    this.cameraController.dispose();
    this.mesh.geometry.dispose();
    this.moodMesh.geometry.dispose();
    this.atmosphereMesh.geometry.dispose();
    this.moodAverageQuad.geometry.dispose();
    this.material.dispose();
    this.regionMaterial?.dispose();
    this.moodMaterial.dispose();
    this.moodAverageMaterial.dispose();
    this.atmosphereMaterial.dispose();
    this.visibleTarget.dispose();
    this.moodTarget.dispose();
  }

  private applyRotation() {
    this.mesh.rotation.x = MathUtils.degToRad(this.planetViewSettings.tilt);
    this.mesh.rotation.y = this.rotationY;
    this.moodMesh.rotation.copy(this.mesh.rotation);
    this.raisedSurface?.surface.rotation.copy(this.mesh.rotation);
    this.raisedSurface?.mood.rotation.copy(this.mesh.rotation);
  }

  private getRegionMaterial(selector: RuleSplitSelector) {
    const selectorKind = getRuleSplitSelectorShaderKind(selector);

    if (!this.regionMaterial) {
      this.regionMaterial = createPlanetRegionMaterial(selector);
    }

    const fragmentShader = getPlanetRegionFragmentShader(selectorKind);

    if (this.regionMaterial.fragmentShader !== fragmentShader) {
      this.regionMaterial.fragmentShader = fragmentShader;
      this.regionMaterial.needsUpdate = true;
    }

    applyRuleSplitSelectorUniforms(this.regionMaterial, selector);

    return this.regionMaterial;
  }

  private syncAtmosphereMode() {
    this.atmosphereMaterial.uniforms.atmosphereMode.value = getAtmosphereModeUniform(
      this.planetViewSettings.atmosphereMode,
    );
  }

  private renderMoodTexture(renderer: WebGLRenderer) {
    const previousRenderTarget = renderer.getRenderTarget();
    const previousClearColor = renderer.getClearColor(new Color());
    const previousClearAlpha = renderer.getClearAlpha();

    const radius = 1 + this.maximumDisplacement;
    this.moodCamera.position.copy(this.cameraController.camera.position).setLength(MOOD_CAMERA_DISTANCE * radius);
    this.moodCamera.far = 10 * radius;
    this.moodCamera.lookAt(0, 0, 0);
    this.moodCamera.aspect = 1;
    this.moodCamera.updateProjectionMatrix();
    renderer.setRenderTarget(this.visibleTarget);
    // Alpha marks sphere coverage independently of its colors and the scene background.
    renderer.setClearColor(0x000000, 0);
    try {
      renderer.clear();
      renderer.render(this.moodScene, this.moodCamera);
      renderer.setRenderTarget(this.moodTarget);
      renderer.render(this.averageScene, this.averageCamera);
    } finally {
      renderer.setRenderTarget(previousRenderTarget);
      renderer.setClearColor(previousClearColor, previousClearAlpha);
    }
  }
}

function getAtmosphereModeUniform(mode: PlanetViewSettings['atmosphereMode']) {
  if (mode === 'none') {
    return 0;
  }

  if (mode === 'haze') {
    return 2;
  }

  return mode === 'bulb' ? 3 : 1;
}

function createPlanetTextureMaterial(fragmentShader = planetTextureFragmentShader) {
  return new ShaderMaterial({
    vertexShader: planetTextureVertexShader,
    fragmentShader,
    uniforms: {
      planetTexture: { value: null as Texture | null },
    },
  });
}

function createPlanetRegionMaterial(selector: RuleSplitSelector) {
  return new ShaderMaterial({
    vertexShader: planetTextureVertexShader,
    fragmentShader: getPlanetRegionFragmentShader(
      getRuleSplitSelectorShaderKind(selector),
    ),
    uniforms: {
      planetTexture: { value: null as Texture | null },
      gridSize: { value: new Vector2(1, 1) },
      regionAColor: { value: new Vector3(1, 1, 1) },
      regionBColor: { value: new Vector3(1, 1, 1) },
      ...createRuleSplitSelectorMaterialUniforms(selector),
    },
  });
}

function createLinearRenderTarget(width: number, height: number) {
  return new WebGLRenderTarget(width, height, {
    depthBuffer: false,
    magFilter: LinearFilter,
    minFilter: LinearFilter,
    stencilBuffer: false,
  });
}
