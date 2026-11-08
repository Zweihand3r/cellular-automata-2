import {
  BackSide,
  Color,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Matrix3,
  Matrix4,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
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
  planetAtmosphereVertexShader,
  planetAtmosphereFragmentShader,
  createPlanetMoodAverageFragmentShader,
  createPlanetMoodSourceFragmentShader,
  getPlanetRegionFragmentShader,
  type PlanetMoodSourceKind,
} from '../../shaders/planet';
import type {
  EngineRegionOverlaySettings,
  EngineRuleSplitSettings,
  EngineVisualSettings,
  PlanetViewSettings,
} from '../engineTypes';
import {
  PLANET_ATMOSPHERE_SCALE_HEIGHTS,
  PLANET_ATMOSPHERE_SHAPES,
  SCENE_CLAY_COLOR,
  SCENE_LIGHT_DIRECTION,
} from '../../../constants/scene';
import { hexToRgb } from '../../../constants/visualPresets';
import { PlanetSurface, getPlanetSurfaceRadius } from './PlanetSurface';
import { resolveSceneBackground } from './sceneBackground';
import {
  applyRuleSplitSelectorUniforms,
  createRuleSplitSelectorMaterialUniforms,
} from './ruleSplitUniforms';

// The mood map averages grid-space color into coarse longitude/latitude tiles.
const MOOD_MAP_COLUMNS = 24;
const MOOD_MAP_ROWS = 12;
// The mood source reduces the grid to 8 x 8 texels per tile, each averaging every cell it covers.
const MOOD_SOURCE_WIDTH = MOOD_MAP_COLUMNS * 8;
const MOOD_SOURCE_HEIGHT = MOOD_MAP_ROWS * 8;
// Each tile averages a footprint two tiles wide, overlapping its neighbours. Samples read
// mip levels as wide as their spacing, so 8 x 4 of them cover the whole footprint.
const MOOD_TILE_FOOTPRINT = 2;
const MOOD_TILE_LONGITUDE_SAMPLES = 8;
const MOOD_TILE_LATITUDE_SAMPLES = 4;
// The tessellated shell sits inside its analytic sphere; pad it so the traced edge is never clipped.
const ATMOSPHERE_MESH_PADDING = 1.02;
const CLAY_COLOR = hexToRgb(SCENE_CLAY_COLOR);
const LIGHT_DIRECTION = new Vector3(...SCENE_LIGHT_DIRECTION).normalize();

export class PlanetPresenter {
  private readonly scene = new Scene();
  private readonly moodSourceScene = new Scene();
  private readonly averageScene = new Scene();
  private readonly averageCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly cameraController: SceneCameraController;
  private readonly material = createPlanetTextureMaterial();
  private regionMaterial: ShaderMaterial | null = null;
  private moodSourceKind: PlanetMoodSourceKind = 'plain';
  private readonly moodSourceMaterial = new ShaderMaterial({
    vertexShader: fullscreenVertexShader,
    fragmentShader: createPlanetMoodSourceFragmentShader('plain'),
    uniforms: {
      colorTexture: { value: null as Texture | null },
      heightTexture: { value: null as Texture | null },
      blendedColorTexture: { value: null as Texture | null },
      gridSize: { value: new Vector2(1, 1) },
      sourceSize: { value: new Vector2(MOOD_SOURCE_WIDTH, MOOD_SOURCE_HEIGHT) },
      heightScale: { value: 0 },
      terrainHeightRange: { value: 0 },
      backgroundColor: { value: new Vector3() },
      rawStateOutput: { value: false },
      sceneClayEnabled: { value: false },
      sceneClayColor: { value: new Vector3(...CLAY_COLOR) },
    },
    depthTest: false,
    depthWrite: false,
  });
  // Mipmaps let tile averages read wide footprints without skipping source texels.
  private readonly moodSourceTarget = createLinearRenderTarget(MOOD_SOURCE_WIDTH, MOOD_SOURCE_HEIGHT, true, true);
  private readonly moodTarget = createLinearRenderTarget(MOOD_MAP_COLUMNS, MOOD_MAP_ROWS, true);
  private readonly moodAverageMaterial = new ShaderMaterial({
    vertexShader: fullscreenVertexShader,
    fragmentShader: createPlanetMoodAverageFragmentShader(
      MOOD_MAP_COLUMNS, MOOD_MAP_ROWS, MOOD_TILE_FOOTPRINT,
      MOOD_TILE_LONGITUDE_SAMPLES, MOOD_TILE_LATITUDE_SAMPLES,
      MOOD_SOURCE_WIDTH, MOOD_SOURCE_HEIGHT,
    ),
    uniforms: {
      moodSourceTexture: { value: this.moodSourceTarget.texture },
    },
  });
  private readonly moodSourceQuad: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly moodAverageQuad: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly atmosphereMaterial = new ShaderMaterial({
    vertexShader: planetAtmosphereVertexShader,
    fragmentShader: planetAtmosphereFragmentShader,
    uniforms: {
      moodTexture: { value: this.moodTarget.texture },
      planetInverseRotation: { value: new Matrix3() },
      atmosphereShellRadius: { value: 1 },
      atmosphereTerrainRange: { value: 0 },
      atmosphereScaleHeight: { value: 1 },
      atmosphereDensity: { value: 0 },
      atmosphereLit: { value: false },
      lightDirection: { value: LIGHT_DIRECTION },
      sceneNightAmount: { value: 0 },
    },
    // Back faces cover the shell's outline from outside and the whole view from inside it.
    side: BackSide,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  private readonly mesh: Mesh<SphereGeometry, ShaderMaterial>;
  private readonly atmosphereMesh: Mesh<SphereGeometry, ShaderMaterial>;
  private readonly planetRotation = new Matrix4();
  // The grid-space mood map only changes with the grid's colors, not the camera or spin.
  private moodDirty = true;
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
    this.mesh = new Mesh(new SphereGeometry(1, 96, 48), this.material);
    // One full-screen quad reduces the grid for every surface kind.
    this.moodSourceQuad = new Mesh(new PlaneGeometry(2, 2), this.moodSourceMaterial);
    this.moodSourceQuad.frustumCulled = false;
    this.mesh.renderOrder = 1;
    this.atmosphereMesh = new Mesh(new SphereGeometry(1, 64, 32), this.atmosphereMaterial);
    this.atmosphereMesh.renderOrder = 2;
    this.moodAverageQuad = new Mesh(new PlaneGeometry(2, 2), this.moodAverageMaterial);
    this.applyRotation();
    this.scene.add(this.atmosphereMesh);
    this.scene.add(this.mesh);
    this.moodSourceScene.add(this.moodSourceQuad);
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

    this.setMoodSourceKind('plain');
    const source = this.moodSourceMaterial.uniforms;
    if (source.colorTexture.value !== texture) this.moodDirty = true;
    source.colorTexture.value = texture;
    source.gridSize.value.set(gridWidth, gridHeight);
    // Plain is unlit and flat, so its atmosphere is unlit and rests on the sphere.
    this.atmosphereMaterial.uniforms.atmosphereLit.value = false;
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
    blackBackground: boolean,
  ) {
    const type = visual.surfaceType;
    if (this.raisedSurface?.type !== type) {
      this.releaseSurfaceResources();
      this.raisedSurface = new PlanetSurface(split, width, height, type);
      this.scene.add(this.raisedSurface.surface);
      this.applyRotation();
      this.moodDirty = true;
    }
    this.mesh.visible = false;
    const radius = getPlanetSurfaceRadius(height, visual);
    if (this.maximumDisplacement !== radius - 1 || this.projection !== visual.sceneCameraProjection) {
      this.maximumDisplacement = radius - 1;
      this.setCameraProjection(visual.sceneCameraProjection);
    }
    this.cameraController.camera.updateMatrixWorld();
    this.raisedSurface.surface.updateMatrixWorld();
    this.raisedSurface.update(renderer, state, colors, width, height, visual, split, overlay, this.cameraController.camera, radius);
    const atmosphere = this.atmosphereMaterial.uniforms;
    atmosphere.atmosphereLit.value = visual.outputMode !== 'state-texture';
    atmosphere.sceneNightAmount.value = visual.sceneNightAmount;
    const moodSource = this.raisedSurface.moodSource;
    this.setMoodSourceKind(moodSource.kind);
    const source = this.moodSourceMaterial.uniforms;
    source.colorTexture.value = moodSource.colorTexture;
    source.heightTexture.value = moodSource.heightTexture;
    source.blendedColorTexture.value = moodSource.blendedColorTexture;
    source.backgroundColor.value.copy(moodSource.backgroundColor);
    source.rawStateOutput.value = moodSource.rawStateOutput;
    source.sceneClayEnabled.value = moodSource.clay;
    source.gridSize.value.set(width, height);
    source.heightScale.value = Math.PI / height;
    const background = visual.sceneClayEnabled && visual.outputMode !== 'state-texture'
      ? CLAY_COLOR : visual.backgroundColor;
    this.present(renderer, resolveSceneBackground(background, blackBackground));
  }

  invalidatePresentation() {
    this.raisedSurface?.invalidate();
    this.moodDirty = true;
  }

  releaseSurfaceResources() {
    if (!this.raisedSurface) return;
    this.raisedSurface.surface.removeFromParent();
    this.raisedSurface.dispose();
    this.raisedSurface = null;
    this.mesh.visible = true;
    this.maximumDisplacement = 0;
    this.moodDirty = true;
    this.setCameraProjection(this.projection);
  }

  private present(renderer: WebGLRenderer, background: EngineVisualSettings['backgroundColor']) {
    const camera = this.cameraController.camera;
    camera.updateMatrixWorld();
    this.atmosphereMesh.visible = this.planetViewSettings.atmosphereMode !== 'none';
    if (this.atmosphereMesh.visible) {
      this.syncAtmosphere();
      if (this.moodDirty) this.renderMoodTexture(renderer);
    } else {
      // Skipped mood updates must be caught up when the atmosphere returns.
      this.moodDirty = true;
    }
    renderer.getClearColor(this.previousClearColor);
    const alpha = renderer.getClearAlpha();
    this.backgroundColor.setRGB(...background, SRGBColorSpace);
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
    this.applyRotation();
  }

  dispose() {
    this.releaseSurfaceResources();
    this.cameraController.dispose();
    this.mesh.geometry.dispose();
    this.moodSourceQuad.geometry.dispose();
    this.atmosphereMesh.geometry.dispose();
    this.moodAverageQuad.geometry.dispose();
    this.material.dispose();
    this.regionMaterial?.dispose();
    this.moodSourceMaterial.dispose();
    this.moodAverageMaterial.dispose();
    this.atmosphereMaterial.dispose();
    this.moodSourceTarget.dispose();
    this.moodTarget.dispose();
  }

  private applyRotation() {
    this.mesh.rotation.x = MathUtils.degToRad(this.planetViewSettings.tilt);
    this.mesh.rotation.y = this.rotationY;
    this.raisedSurface?.surface.rotation.copy(this.mesh.rotation);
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

  private syncAtmosphere() {
    const mode = this.planetViewSettings.atmosphereMode;
    if (mode === 'none') return;
    const shape = PLANET_ATMOSPHERE_SHAPES[mode];
    const uniforms = this.atmosphereMaterial.uniforms;
    // The air rests on the local average terrain, which the mood map stores as a
    // share of the tallest possible terrain; the shell clears the tallest terrain too.
    const terrainRange = this.maximumDisplacement;
    const shellRadius = 1 + terrainRange + shape.scaleHeight * PLANET_ATMOSPHERE_SCALE_HEIGHTS;
    uniforms.atmosphereScaleHeight.value = shape.scaleHeight;
    uniforms.atmosphereDensity.value = shape.density;
    uniforms.atmosphereShellRadius.value = shellRadius;
    uniforms.atmosphereTerrainRange.value = terrainRange;
    this.moodSourceMaterial.uniforms.terrainHeightRange.value = terrainRange;
    this.atmosphereMesh.scale.setScalar(shellRadius * ATMOSPHERE_MESH_PADDING);
    // Mood lookups follow the grid as the planet spins and tilts beneath the fixed sun.
    this.planetRotation.makeRotationFromEuler(this.mesh.rotation);
    uniforms.planetInverseRotation.value.setFromMatrix4(this.planetRotation).transpose();
  }

  private setMoodSourceKind(kind: PlanetMoodSourceKind) {
    if (kind === this.moodSourceKind) return;
    this.moodSourceKind = kind;
    this.moodSourceMaterial.fragmentShader = createPlanetMoodSourceFragmentShader(kind);
    this.moodSourceMaterial.needsUpdate = true;
    this.moodDirty = true;
  }

  private renderMoodTexture(renderer: WebGLRenderer) {
    const previousRenderTarget = renderer.getRenderTarget();
    try {
      // Both full-screen passes write every texel. Three regenerates the source mipmaps
      // after the first pass, before the tile averages read them.
      renderer.setRenderTarget(this.moodSourceTarget);
      renderer.render(this.moodSourceScene, this.averageCamera);
      renderer.setRenderTarget(this.moodTarget);
      renderer.render(this.averageScene, this.averageCamera);
      this.moodDirty = false;
    } finally {
      renderer.setRenderTarget(previousRenderTarget);
    }
  }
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

function createLinearRenderTarget(width: number, height: number, wrapLongitude = false, mipmaps = false) {
  return new WebGLRenderTarget(width, height, {
    depthBuffer: false,
    magFilter: LinearFilter,
    minFilter: mipmaps ? LinearMipmapLinearFilter : LinearFilter,
    generateMipmaps: mipmaps,
    stencilBuffer: false,
    ...(wrapLongitude ? { wrapS: RepeatWrapping } : {}),
  });
}
