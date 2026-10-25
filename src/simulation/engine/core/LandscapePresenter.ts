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
  type Texture,
  type WebGLRenderer,
} from 'three';
import { LandscapeCameraController } from '../controls/LandscapeCameraController';
import type { CameraNavigationSettings } from '../../../constants/camera';
import type { DisplayMode } from '../../../constants/displayModes';
import {
  LANDSCAPE_FOG_START_RATIO,
  LANDSCAPE_FOG_END_RATIO,
  LANDSCAPE_SHADOW_MAP_SIZES,
  LANDSCAPE_CLAY_COLOR,
} from '../../../constants/landscape';
import { areLivingCellColorsVisible } from '../../../visual/livingCellColors';
import { hexToRgb } from '../../../constants/visualPresets';
import { cellSizingModeToUniform } from '../../shaders/cellSizing';
import { createLandscapeVertexShader } from '../../shaders/landscapeVertex';
import {
  createLandscapeFragmentShader,
  createLandscapeGroundFragmentShader,
  createLandscapeGroundVertexShader,
} from '../../shaders/landscapeFragment';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';
import type {
  EngineRegionOverlaySettings,
  EngineRuleSplitSettings,
  EngineVisualSettings,
} from '../engineTypes';
import { getRegionalRuleStateCountSelectorKind } from '../ruleSplitConfiguration';
import { applyRuleSplitSelectorUniforms, createRuleSplitSelectorMaterialUniforms } from './ruleSplitUniforms';
import { LandscapeShadowPass } from './LandscapeShadowPass';

const LIGHT_DIRECTION = new Vector3(-0.45, 0.85, 0.6).normalize();
const CLAY_COLOR = hexToRgb(LANDSCAPE_CLAY_COLOR);

export class LandscapePresenter {
  private readonly scene = new Scene();
  private readonly cameraController: LandscapeCameraController;
  private readonly geometry = createColumnGeometry();
  private readonly material: RawShaderMaterial;
  private readonly columns: Mesh<InstancedBufferGeometry, RawShaderMaterial>;
  private readonly gridSize = new Vector2();
  private readonly viewLightDirection = new Vector3();
  private shadows: LandscapeShadowPass | null = null;
  private readonly shadowUniforms = {
    landscapeShadowsEnabled: { value: false },
    landscapeShadowMap: { value: null as Texture | null },
    landscapeShadowMatrix: { value: new Matrix4() },
    landscapeShadowBias: { value: 0 },
    landscapeShadowNormalBias: { value: 0 },
    landscapeShadowTexelSize: { value: new Vector2(1, 1) },
  };
  private readonly fogUniforms = {
    fogEnabled: { value: false },
    fogColor: { value: new Vector3() },
    fogRange: { value: new Vector2() },
  };
  private readonly groundMaterial = new ShaderMaterial({
    vertexShader: createLandscapeGroundVertexShader(),
    fragmentShader: createLandscapeGroundFragmentShader('none'),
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
    this.cameraController = new LandscapeCameraController(canvas, displayMode, navigation);
    const regionUniforms = createRuleSplitSelectorMaterialUniforms(split.selector);
    this.material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: createLandscapeVertexShader('none'),
      fragmentShader: createLandscapeFragmentShader('none'),
      uniforms: {
        stateTexture: { value: null },
        colorTexture: { value: null },
        gridSize: { value: this.gridSize },
        stateCount: { value: 2 },
        secondaryStateCount: { value: 2 },
        liveCellsVisible: { value: true },
        refractoryLayerEnabled: { value: false },
        trailsLayerEnabled: { value: false },
        trailAfterRefractory: { value: false },
        rawStateOutput: { value: false },
        landscapeClayEnabled: { value: false },
        landscapeClayColor: { value: new Vector3(...CLAY_COLOR) },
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
      vertexShader: createLandscapeGroundVertexShader(),
      fragmentShader: createLandscapeGroundFragmentShader(getRuleSplitSelectorShaderKind(split.selector)),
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
    this.columns = new Mesh(this.geometry, this.material);
    this.columns.frustumCulled = false;
    this.scene.add(this.ground, this.columns);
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

  invalidateShadows() {
    this.shadows?.invalidate();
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
    const maximumHeight = Math.max(...Object.values(visual.landscape).map((profile) => profile.maxHeight));
    if (gridChanged) {
      this.gridSize.set(width, height);
      this.geometry.instanceCount = width * height;
    }
    const platformVisible = visual.landscapeGroundMode === 'platform';
    this.cameraController.setScene(
      width, height, maximumHeight, visual.landscapeCameraProjection,
      platformVisible ? visual.landscapePlatformPadding : 0,
      platformVisible ? visual.landscapePlatformThickness : 0,
    );
    const camera = this.cameraController.camera;
    const regionKind = getRegionalRuleStateCountSelectorKind(visual.stateCount, split);
    const outlineKind = overlay.visible ? getRuleSplitSelectorShaderKind(split.selector) : 'none';
    const composedOutput = visual.outputMode !== 'state-texture';
    const shadowsEnabled = visual.landscapeShadowQuality !== 'off' && composedOutput;
    const fogEnabled = visual.landscapeGroundMode === 'endless' && composedOutput;
    const shaderKey = `${regionKind}|${outlineKind}|${shadowsEnabled}|${fogEnabled}`;
    if (shaderKey !== this.shaderKey) {
      const features = { shadows: shadowsEnabled, fog: fogEnabled };
      this.material.vertexShader = createLandscapeVertexShader(regionKind, features);
      this.material.fragmentShader = createLandscapeFragmentShader(outlineKind, features);
      this.material.needsUpdate = true;
      const groundVertexShader = createLandscapeGroundVertexShader(features);
      this.groundMaterial.vertexShader = groundVertexShader;
      this.groundMaterial.fragmentShader = createLandscapeGroundFragmentShader('none', features);
      this.groundMaterial.needsUpdate = true;
      this.groundOutlineMaterial.vertexShader = groundVertexShader;
      this.groundOutlineMaterial.fragmentShader = createLandscapeGroundFragmentShader(outlineKind, features);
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
    const clayActive = visual.landscapeClayEnabled && !uniforms.rawStateOutput.value;
    uniforms.landscapeClayEnabled.value = clayActive;
    const presentationBackground = clayActive ? CLAY_COLOR : visual.backgroundColor;
    for (const layer of ['living', 'refractory', 'trails'] as const) {
      const profile = visual.landscape[layer];
      uniforms[`${layer}HeightMode`].value = cellSizingModeToUniform(profile.mode);
      uniforms[`${layer}HeightRange`].value.set(profile.minHeight, profile.maxHeight);
    }
    uniforms.regionAColor.value.set(...overlay.regionAColor);
    uniforms.regionBColor.value.set(...overlay.regionBColor);
    applyRuleSplitSelectorUniforms(this.material, split.selector);
    applyRuleSplitSelectorUniforms(this.groundOutlineMaterial, split.selector);
    this.groundMaterial.uniforms.backgroundColor.value.set(...presentationBackground);
    this.groundMaterial.uniforms.rawStateOutput.value = uniforms.rawStateOutput.value;
    this.ground.material = overlay.visible ? this.groundOutlineMaterial : this.groundMaterial;
    camera.updateMatrixWorld();
    this.updateGround(camera, visual);
    this.fogUniforms.fogEnabled.value = fogEnabled;
    const depthRange = camera.far - camera.near;
    this.fogUniforms.fogRange.value.set(
      camera.near + depthRange * LANDSCAPE_FOG_START_RATIO,
      camera.near + depthRange * LANDSCAPE_FOG_END_RATIO,
    );
    this.viewLightDirection.copy(LIGHT_DIRECTION).transformDirection(camera.matrixWorldInverse);
    const shadowMapSize = visual.landscapeShadowQuality === 'off'
      ? 0
      : LANDSCAPE_SHADOW_MAP_SIZES[visual.landscapeShadowQuality];
    this.shadowUniforms.landscapeShadowsEnabled.value = shadowsEnabled;
    if (this.shadowUniforms.landscapeShadowsEnabled.value) {
      this.shadows ??= new LandscapeShadowPass(this.geometry, this.material, LIGHT_DIRECTION);
      this.shadows.render(renderer, width, height, maximumHeight, shadowMapSize);
      this.shadowUniforms.landscapeShadowMap.value = this.shadows.texture;
      this.shadowUniforms.landscapeShadowMatrix.value.copy(this.shadows.matrix);
      this.shadowUniforms.landscapeShadowBias.value = this.shadows.depthBias;
      this.shadowUniforms.landscapeShadowNormalBias.value = this.shadows.normalBias;
      this.shadowUniforms.landscapeShadowTexelSize.value.setScalar(1 / this.shadows.mapSize);
    } else if (visual.landscapeShadowQuality === 'off') {
      this.shadows?.dispose();
      this.shadows = null;
      this.shadowUniforms.landscapeShadowMap.value = null;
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
    const mode = visual.landscapeGroundMode;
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
    const padding = visual.landscapePlatformPadding;
    const thickness = visual.landscapePlatformThickness;
    this.ground.geometry = this.platformGeometry;
    this.ground.rotation.x = 0;
    // Keep the top at cell bases (y = 0), extending the slab downward.
    this.ground.position.set(0, -thickness * 0.5, 0);
    this.ground.scale.set(width + padding * 2, thickness, height + padding * 2);
  }

  dispose() {
    this.cameraController.dispose();
    this.shadows?.dispose();
    this.geometry.dispose();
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
