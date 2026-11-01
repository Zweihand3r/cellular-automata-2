import {
  AdditiveBlending,
  Color,
  LinearFilter,
  MathUtils,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
  type WebGLRenderer,
  WebGLRenderTarget,
  Vector2,
  Vector3,
} from 'three';
import { SceneCameraController } from '../controls/SceneCameraController';
import type { CameraNavigationSettings, CameraProjection } from '../../../constants/camera';
import type { DisplayMode } from '../../../constants/displayModes';
import type { RuleSplitSelector } from '../../rules/ruleSplit';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';
import { fullscreenVertexShader } from '../../shaders/fullscreenVertex';
import {
  planetTextureVertexShader,
  planetTextureFragmentShader,
  atmosphereFragmentShader,
  createPlanetMoodAverageFragmentShader,
  getPlanetRegionFragmentShader,
} from '../../shaders/planet';
import type {
  EngineRegionOverlaySettings,
  PlanetViewSettings,
} from '../engineTypes';
import {
  applyRuleSplitSelectorUniforms,
  createRuleSplitSelectorMaterialUniforms,
} from './ruleSplitUniforms';

const VISIBLE_TEXTURE_SIZE = 128;
const MOOD_GRID_SIZE = 12;
const MOOD_TILE_SAMPLE_COUNT = 6;
const MOOD_CAMERA_DISTANCE = 4.8;

export class PlanetPresenter {
  private readonly scene = new Scene();
  private readonly moodScene = new Scene();
  private readonly averageScene = new Scene();
  private readonly averageCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly moodCamera = new PerspectiveCamera(38, 1, 0.1, 10);
  private readonly cameraController: SceneCameraController;
  private readonly material = createPlanetTextureMaterial();
  private regionMaterial: ShaderMaterial | null = null;
  private readonly moodMaterial = createPlanetTextureMaterial();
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
    vertexShader: planetTextureVertexShader,
    fragmentShader: atmosphereFragmentShader,
    uniforms: {
      atmosphereMode: { value: 1 },
      moodTexture: { value: this.moodTarget.texture },
    },
    blending: AdditiveBlending,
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

  constructor(
    canvas: HTMLCanvasElement,
    planetViewSettings: PlanetViewSettings,
    displayMode: DisplayMode,
    navigation: CameraNavigationSettings,
    projection: CameraProjection,
  ) {
    this.planetViewSettings = planetViewSettings;
    this.displayMode = displayMode;
    this.cameraController = new SceneCameraController(canvas, displayMode, navigation, 'planet');
    this.setCameraProjection(projection);
    this.syncAtmosphereMode();
    this.mesh = new Mesh(new SphereGeometry(1, 96, 48), this.material);
    this.moodMesh = new Mesh(new SphereGeometry(1, 96, 48), this.moodMaterial);
    this.mesh.renderOrder = 1;
    this.atmosphereMesh = new Mesh(new PlaneGeometry(3.1, 3.1), this.atmosphereMaterial);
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
    this.cameraController.setScene(2, 2, 0, projection);
  }

  resetCamera() {
    this.cameraController.reset();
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
  ) {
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
    const camera = this.cameraController.camera;
    camera.updateMatrixWorld();
    this.atmosphereMesh.quaternion.copy(camera.quaternion);
    this.atmosphereMesh.visible = this.planetViewSettings.atmosphereMode !== 'none';
    if (this.atmosphereMesh.visible) this.renderMoodTexture(renderer);
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(this.scene, camera);
    this.cameraController.markPresented();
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

    this.moodCamera.position.copy(this.cameraController.camera.position).setLength(MOOD_CAMERA_DISTANCE);
    this.moodCamera.lookAt(0, 0, 0);
    this.moodCamera.aspect = 1;
    this.moodCamera.updateProjectionMatrix();
    renderer.setRenderTarget(this.visibleTarget);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(this.moodScene, this.moodCamera);
    this.moodAverageMaterial.uniforms.visibleTexture.value = this.visibleTarget.texture;
    renderer.setRenderTarget(this.moodTarget);
    renderer.render(this.averageScene, this.averageCamera);
    renderer.setRenderTarget(previousRenderTarget);
    renderer.setClearColor(previousClearColor, previousClearAlpha);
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

function createPlanetTextureMaterial() {
  return new ShaderMaterial({
    vertexShader: planetTextureVertexShader,
    fragmentShader: planetTextureFragmentShader,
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
