import {
  BoxGeometry,
  Color,
  GLSL3,
  InstancedBufferGeometry,
  Matrix4,
  Mesh,
  PlaneGeometry,
  RawShaderMaterial,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type Camera,
  type BufferGeometry,
  type Texture,
  type WebGLRenderer,
} from 'three';
import { SceneCameraController } from '../controls/SceneCameraController';
import type { CameraNavigationSettings } from '../../../constants/camera';
import type { DisplayMode } from '../../../constants/displayModes';
import {
  SCENE_FOG_START_RATIO,
  SCENE_FOG_END_RATIO,
  SCENE_SHADOW_MAP_SIZES,
  SCENE_CLAY_COLOR,
} from '../../../constants/scene';
import { areLivingCellColorsVisible } from '../../../visual/livingCellColors';
import { hexToRgb } from '../../../constants/visualPresets';
import { cellSizingModeToUniform } from '../../shaders/cellSizing';
import { createColumnSurfaceVertexShader } from '../../shaders/surfaceVertex';
import { createSmoothSurfaceVertexShader } from '../../shaders/smoothSurfaceVertex';
import { smoothSurfaceShadowDepthFragmentShader } from '../../shaders/sceneShadow';
import {
  createSurfaceFragmentShader,
  createSceneGroundFragmentShader,
  createSceneGroundVertexShader,
} from '../../shaders/surfaceFragment';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';
import type {
  EngineRegionOverlaySettings,
  EngineRuleSplitSettings,
  EngineVisualSettings,
} from '../engineTypes';
import { getRegionalRuleStateCountSelectorKind } from '../ruleSplitConfiguration';
import { applyRuleSplitSelectorUniforms, createRuleSplitSelectorMaterialUniforms } from './ruleSplitUniforms';
import { SceneShadowPass } from './SceneShadowPass';
import { SurfaceMapPass } from './SurfaceMapPass';
import { createSmoothSurfaceGeometry } from './smoothSurfaceGeometry';

const LIGHT_DIRECTION = new Vector3(-0.45, 0.85, 0.6).normalize();
const CLAY_COLOR = hexToRgb(SCENE_CLAY_COLOR);

export class SurfacePresenter {
  private readonly scene = new Scene();
  private readonly cameraController: SceneCameraController;
  private readonly columnGeometry = createColumnGeometry();
  private readonly material: RawShaderMaterial;
  private readonly surface: Mesh<BufferGeometry, RawShaderMaterial>;
  private smoothGeometry: BufferGeometry | null = null;
  private surfacePass: SurfaceMapPass | null = null;
  private readonly gridSize = new Vector2();
  private readonly viewLightDirection = new Vector3();
  private shadows: SceneShadowPass | null = null;
  private readonly shadowUniforms = {
    sceneShadowsEnabled: { value: false },
    sceneShadowMap: { value: null as Texture | null },
    sceneShadowMatrix: { value: new Matrix4() },
    sceneShadowBias: { value: 0 },
    sceneShadowNormalBias: { value: 0 },
    sceneShadowTexelSize: { value: new Vector2(1, 1) },
  };
  private readonly fogUniforms = {
    fogEnabled: { value: false },
    fogColor: { value: new Vector3() },
    fogRange: { value: new Vector2() },
  };
  private readonly groundMaterial = new ShaderMaterial({
    vertexShader: createSceneGroundVertexShader(),
    fragmentShader: createSceneGroundFragmentShader('none'),
    // Resolve coincident depths without separating the ground from cell bases.
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    uniforms: {
      backgroundColor: this.fogUniforms.fogColor,
      gridSize: { value: this.gridSize },
      lightDirection: { value: this.viewLightDirection },
      rawStateOutput: { value: false },
      ...this.fogUniforms,
      ...this.shadowUniforms,
    },
  });
  private readonly groundPlaneGeometry = new PlaneGeometry(1, 1);
  private readonly platformGeometry = new BoxGeometry(1, 1, 1);
  private readonly ground = new Mesh<PlaneGeometry | BoxGeometry, ShaderMaterial>(this.platformGeometry, this.groundMaterial);
  private readonly groundFrustumCorner = new Vector3();
  private readonly groundOutlineMaterial: ShaderMaterial;
  private readonly backgroundClearColor = new Color();
  private readonly previousClearColor = new Color();
  private shaderKey = '';

  constructor(
    canvas: HTMLCanvasElement,
    split: EngineRuleSplitSettings,
    displayMode: DisplayMode,
    navigation: CameraNavigationSettings,
  ) {
    this.cameraController = new SceneCameraController(canvas, displayMode, navigation);
    const regionUniforms = createRuleSplitSelectorMaterialUniforms(split.selector);
    this.material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: createColumnSurfaceVertexShader('none'),
      fragmentShader: createSurfaceFragmentShader('none'),
      uniforms: {
        stateTexture: { value: null },
        colorTexture: { value: null },
        heightTexture: { value: null },
        blendedColorTexture: { value: null },
        backgroundColor: this.fogUniforms.fogColor,
        gridSize: { value: this.gridSize },
        stateCount: { value: 2 },
        secondaryStateCount: { value: 2 },
        liveCellsVisible: { value: true },
        refractoryLayerEnabled: { value: false },
        trailsLayerEnabled: { value: false },
        trailAfterRefractory: { value: false },
        rawStateOutput: { value: false },
        sceneClayEnabled: { value: false },
        sceneClayColor: { value: new Vector3(...CLAY_COLOR) },
        ...this.fogUniforms,
        ...this.shadowUniforms,
        lightDirection: { value: this.viewLightDirection },
        regionAColor: { value: new Vector3() },
        regionBColor: { value: new Vector3() },
        ...Object.fromEntries(['living', 'refractory', 'trails'].flatMap((layer) => [
          [`${layer}HeightMode`, { value: 0 }],
          [`${layer}HeightRange`, { value: new Vector2(0, 1) }],
        ])),
        ...regionUniforms,
      },
    });
    this.groundOutlineMaterial = new ShaderMaterial({
      vertexShader: createSceneGroundVertexShader(),
      fragmentShader: createSceneGroundFragmentShader(getRuleSplitSelectorShaderKind(split.selector)),
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      uniforms: {
        ...this.groundMaterial.uniforms,
        regionAColor: this.material.uniforms.regionAColor,
        regionBColor: this.material.uniforms.regionBColor,
        ...createRuleSplitSelectorMaterialUniforms(split.selector),
      },
    });
    this.surface = new Mesh(this.columnGeometry, this.material);
    this.surface.frustumCulled = false;
    this.scene.add(this.ground, this.surface);
  }

  setDisplayMode(mode: DisplayMode) {
    this.cameraController.setDisplayMode(mode);
  }

  setCameraNavigation(settings: CameraNavigationSettings) {
    this.cameraController.setNavigation(settings);
  }

  setSize(width: number, height: number) {
    this.cameraController.setSize(width, height);
  }

  updateCamera(deltaSeconds: number) {
    return this.cameraController.update(deltaSeconds);
  }

  resetCamera() {
    this.cameraController.reset();
  }

  invalidatePresentation() {
    this.surfacePass?.invalidate();
    this.shadows?.invalidate();
  }

  releaseSurfaceResources() {
    this.surfacePass?.dispose();
    this.surfacePass = null;
    this.shadows?.dispose();
    this.shadows = null;
    this.smoothGeometry?.dispose();
    this.smoothGeometry = null;
    this.surface.geometry = this.columnGeometry;
    this.material.uniforms.heightTexture.value = null;
    this.material.uniforms.blendedColorTexture.value = null;
    this.shadowUniforms.sceneShadowMap.value = null;
    this.shadowUniforms.sceneShadowsEnabled.value = false;
  }

  render(
    renderer: WebGLRenderer,
    state: Texture,
    colors: Texture,
    width: number,
    height: number,
    visual: EngineVisualSettings,
    split: EngineRuleSplitSettings,
    overlay: EngineRegionOverlaySettings,
  ) {
    const gridChanged = this.gridSize.x !== width || this.gridSize.y !== height;
    const maximumHeight = Math.max(...Object.values(visual.surfaceHeights).map((profile) => profile.maxHeight));
    if (gridChanged) {
      this.gridSize.set(width, height);
      this.columnGeometry.instanceCount = width * height;
      this.smoothGeometry?.dispose();
      this.smoothGeometry = null;
    }
    const smoothSurface = visual.surfaceType === 'smooth';
    const geometry = smoothSurface
      ? (this.smoothGeometry ??= createSmoothSurfaceGeometry(width, height))
      : this.columnGeometry;
    if (this.surface.geometry !== geometry) {
      this.surface.geometry = geometry;
      this.shadows?.dispose();
      this.shadows = null;
    }
    const platformVisible = visual.sceneGroundMode === 'platform';
    this.cameraController.setScene(
      width, height, maximumHeight, visual.sceneCameraProjection,
      platformVisible ? visual.scenePlatformPadding : 0,
      platformVisible ? visual.scenePlatformThickness : 0,
    );
    const camera = this.cameraController.camera;
    const regionKind = getRegionalRuleStateCountSelectorKind(visual.stateCount, split);
    const outlineKind = overlay.visible ? getRuleSplitSelectorShaderKind(split.selector) : 'none';
    const composedOutput = visual.outputMode !== 'state-texture';
    const shadowsEnabled = visual.sceneShadowQuality !== 'off' && composedOutput;
    const fogEnabled = visual.sceneGroundMode === 'endless' && composedOutput;
    const blendedColors = smoothSurface && visual.surfaceColorMode !== 'cells'
      && composedOutput && !visual.sceneClayEnabled;
    const shaderKey = `${smoothSurface}|${regionKind}|${outlineKind}|${shadowsEnabled}|${fogEnabled}|${blendedColors}`;
    if (shaderKey !== this.shaderKey) {
      const features = { shadows: shadowsEnabled, fog: fogEnabled, blendedColors };
      this.material.vertexShader = smoothSurface
        ? createSmoothSurfaceVertexShader(features)
        : createColumnSurfaceVertexShader(regionKind, features);
      this.material.fragmentShader = createSurfaceFragmentShader(outlineKind, features, smoothSurface);
      this.material.needsUpdate = true;
      const groundVertexShader = createSceneGroundVertexShader(features);
      this.groundMaterial.vertexShader = groundVertexShader;
      this.groundMaterial.fragmentShader = createSceneGroundFragmentShader('none', features);
      this.groundMaterial.needsUpdate = true;
      this.groundOutlineMaterial.vertexShader = groundVertexShader;
      this.groundOutlineMaterial.fragmentShader = createSceneGroundFragmentShader(outlineKind, features);
      this.groundOutlineMaterial.needsUpdate = true;
      this.shaderKey = shaderKey;
    }
    const uniforms = this.material.uniforms;
    uniforms.stateTexture.value = state;
    uniforms.colorTexture.value = colors;
    uniforms.stateCount.value = visual.stateCount;
    uniforms.secondaryStateCount.value = split.secondaryRuleMasks.stateCount;
    uniforms.liveCellsVisible.value = areLivingCellColorsVisible({
      ageLayerEnabled: visual.visualLayers.age,
      monoColorEnabled: visual.monoColorEnabled,
    });
    uniforms.refractoryLayerEnabled.value = visual.visualLayers.refractory;
    uniforms.trailsLayerEnabled.value = visual.visualLayers.trails;
    uniforms.trailAfterRefractory.value = visual.trailOnset === 'after-refractory';
    uniforms.rawStateOutput.value = visual.outputMode === 'state-texture';
    const clayActive = visual.sceneClayEnabled && !uniforms.rawStateOutput.value;
    uniforms.sceneClayEnabled.value = clayActive;
    const presentationBackground = clayActive ? CLAY_COLOR : visual.backgroundColor;
    uniforms.backgroundColor.value.set(...presentationBackground);
    for (const layer of ['living', 'refractory', 'trails'] as const) {
      const profile = visual.surfaceHeights[layer];
      uniforms[`${layer}HeightMode`].value = cellSizingModeToUniform(profile.mode);
      uniforms[`${layer}HeightRange`].value.set(profile.minHeight, profile.maxHeight);
    }
    uniforms.regionAColor.value.set(...overlay.regionAColor);
    uniforms.regionBColor.value.set(...overlay.regionBColor);
    applyRuleSplitSelectorUniforms(this.material, split.selector);
    applyRuleSplitSelectorUniforms(this.groundOutlineMaterial, split.selector);
    if (smoothSurface) {
      const colorSmoothness = visual.surfaceColorMode === 'auto-blend'
        ? visual.surfaceSmoothness : visual.surfaceColorSmoothness;
      this.surfacePass ??= new SurfaceMapPass(this.material);
      this.surfacePass.render(
        renderer, width, height, regionKind,
        visual.surfaceSmoothness, colorSmoothness, blendedColors,
      );
      uniforms.heightTexture.value = this.surfacePass.texture;
      uniforms.blendedColorTexture.value = this.surfacePass.colorTexture;
    } else {
      this.surfacePass?.dispose();
      this.surfacePass = null;
      uniforms.heightTexture.value = null;
      uniforms.blendedColorTexture.value = null;
    }
    this.groundMaterial.uniforms.backgroundColor.value.set(...presentationBackground);
    this.groundMaterial.uniforms.rawStateOutput.value = uniforms.rawStateOutput.value;
    this.ground.material = overlay.visible ? this.groundOutlineMaterial : this.groundMaterial;
    camera.updateMatrixWorld();
    this.updateGround(camera, visual);
    this.fogUniforms.fogEnabled.value = fogEnabled;
    const depthRange = camera.far - camera.near;
    this.fogUniforms.fogRange.value.set(
      camera.near + depthRange * SCENE_FOG_START_RATIO,
      camera.near + depthRange * SCENE_FOG_END_RATIO,
    );
    this.viewLightDirection.copy(LIGHT_DIRECTION).transformDirection(camera.matrixWorldInverse);
    const shadowMapSize = visual.sceneShadowQuality === 'off'
      ? 0
      : SCENE_SHADOW_MAP_SIZES[visual.sceneShadowQuality];
    this.shadowUniforms.sceneShadowsEnabled.value = shadowsEnabled;
    if (this.shadowUniforms.sceneShadowsEnabled.value) {
      this.shadows ??= new SceneShadowPass(
        geometry, this.material, LIGHT_DIRECTION,
        smoothSurface ? smoothSurfaceShadowDepthFragmentShader : undefined,
      );
      this.shadows.render(renderer, width, height, maximumHeight, shadowMapSize);
      this.shadowUniforms.sceneShadowMap.value = this.shadows.texture;
      this.shadowUniforms.sceneShadowMatrix.value.copy(this.shadows.matrix);
      this.shadowUniforms.sceneShadowBias.value = this.shadows.depthBias;
      this.shadowUniforms.sceneShadowNormalBias.value = this.shadows.normalBias;
      this.shadowUniforms.sceneShadowTexelSize.value.setScalar(1 / this.shadows.mapSize);
    } else if (visual.sceneShadowQuality === 'off') {
      this.shadows?.dispose();
      this.shadows = null;
      this.shadowUniforms.sceneShadowMap.value = null;
    }
    renderer.getClearColor(this.previousClearColor);
    const previousClearAlpha = renderer.getClearAlpha();
    renderer.setRenderTarget(null);
    // Composed textures already contain display RGB; the renderer converts clear colors.
    this.backgroundClearColor.setRGB(...presentationBackground, SRGBColorSpace);
    renderer.setClearColor(this.backgroundClearColor, 1);
    try {
      renderer.render(this.scene, camera);
    } finally {
      renderer.setClearColor(this.previousClearColor, previousClearAlpha);
    }
    this.cameraController.markPresented();
  }

  private updateGround(camera: Camera, visual: EngineVisualSettings) {
    const mode = visual.sceneGroundMode;
    this.ground.visible = mode !== 'off';
    if (!this.ground.visible) return;

    if (mode === 'endless') {
      this.ground.geometry = this.groundPlaneGeometry;
      this.ground.rotation.x = -Math.PI * 0.5;
      // Cover the frustum's horizontal bounds while retaining the camera's clipping range.
      let radius = 1;
      for (let x = -1; x <= 1; x += 2) {
        for (let y = -1; y <= 1; y += 2) {
          for (let z = -1; z <= 1; z += 2) {
            this.groundFrustumCorner.set(x, y, z).unproject(camera);
            radius = Math.max(
              radius,
              Math.abs(this.groundFrustumCorner.x - camera.position.x),
              Math.abs(this.groundFrustumCorner.z - camera.position.z),
            );
          }
        }
      }
      this.ground.position.set(camera.position.x, 0, camera.position.z);
      this.ground.scale.set(radius * 2, radius * 2, 1);
      return;
    }

    const { x: width, y: height } = this.gridSize;
    const padding = visual.scenePlatformPadding;
    const thickness = visual.scenePlatformThickness;
    this.ground.geometry = this.platformGeometry;
    this.ground.rotation.x = 0;
    // Keep the top at cell bases (y = 0), extending the slab downward.
    this.ground.position.set(0, -thickness * 0.5, 0);
    this.ground.scale.set(width + padding * 2, thickness, height + padding * 2);
  }

  dispose() {
    this.cameraController.dispose();
    this.shadows?.dispose();
    this.surfacePass?.dispose();
    this.smoothGeometry?.dispose();
    this.columnGeometry.dispose();
    this.material.dispose();
    this.groundPlaneGeometry.dispose();
    this.platformGeometry.dispose();
    this.groundMaterial.dispose();
    this.groundOutlineMaterial.dispose();
  }
}

function createColumnGeometry() {
  const source = new BoxGeometry(1, 1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(source.getIndex()?.clone() ?? null);
  geometry.setAttribute('position', source.getAttribute('position').clone());
  geometry.setAttribute('normal', source.getAttribute('normal').clone());
  geometry.instanceCount = 0;
  source.dispose();
  return geometry;
}
