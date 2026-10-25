import {
  BoxGeometry,
  Color,
  GLSL3,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  RawShaderMaterial,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type Texture,
  type WebGLRenderer,
} from 'three';
import { LandscapeCameraController } from '../controls/LandscapeCameraController';
import type { CameraNavigationSettings } from '../../../constants/camera';
import type { DisplayMode } from '../../../constants/displayModes';
import { areLivingCellColorsVisible } from '../../../visual/livingCellColors';
import { cellSizingModeToUniform } from '../../shaders/cellSizing';
import { createLandscapeVertexShader } from '../../shaders/landscapeVertex';
import {
  createLandscapeFragmentShader,
  createLandscapeGroundFragmentShader,
  landscapeGroundFragmentShader,
  landscapeGroundVertexShader,
} from '../../shaders/landscapeFragment';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';
import type {
  EngineRegionOverlaySettings,
  EngineRuleSplitSettings,
  EngineVisualSettings,
} from '../engineTypes';
import { getRegionalRuleStateCountSelectorKind } from '../ruleSplitConfiguration';
import { applyRuleSplitSelectorUniforms, createRuleSplitSelectorMaterialUniforms } from './ruleSplitUniforms';

const LIGHT_DIRECTION = new Vector3(-0.45, 0.85, 0.6).normalize();

export class LandscapePresenter {
  private readonly scene = new Scene();
  private readonly cameraController: LandscapeCameraController;
  private readonly geometry = createColumnGeometry();
  private readonly material: RawShaderMaterial;
  private readonly columns: Mesh<InstancedBufferGeometry, RawShaderMaterial>;
  private readonly groundMaterial = new ShaderMaterial({
    vertexShader: landscapeGroundVertexShader,
    fragmentShader: landscapeGroundFragmentShader,
    uniforms: { backgroundColor: { value: new Vector3() } },
  });
  private readonly ground = new Mesh(new PlaneGeometry(1, 1), this.groundMaterial);
  private readonly groundOutlineMaterial: ShaderMaterial;
  private readonly gridSize = new Vector2();
  private readonly viewLightDirection = new Vector3();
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
      vertexShader: landscapeGroundVertexShader,
      fragmentShader: createLandscapeGroundFragmentShader(getRuleSplitSelectorShaderKind(split.selector)),
      uniforms: {
        gridSize: { value: this.gridSize },
        backgroundColor: { value: new Vector3() },
        regionAColor: this.material.uniforms.regionAColor,
        regionBColor: this.material.uniforms.regionBColor,
        ...createRuleSplitSelectorMaterialUniforms(split.selector),
      },
    });
    this.columns = new Mesh(this.geometry, this.material);
    this.columns.frustumCulled = false;
    this.ground.rotation.x = -Math.PI * 0.5;
    this.ground.position.y = -0.01;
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
      this.ground.scale.set(width, height, 1);
    }
    this.cameraController.setScene(width, height, maximumHeight, visual.landscapeCameraProjection);
    const camera = this.cameraController.camera;
    const regionKind = getRegionalRuleStateCountSelectorKind(visual.stateCount, split);
    const outlineKind = overlay.visible ? getRuleSplitSelectorShaderKind(split.selector) : 'none';
    const shaderKey = `${regionKind}|${outlineKind}`;
    if (shaderKey !== this.shaderKey) {
      this.material.vertexShader = createLandscapeVertexShader(regionKind);
      this.material.fragmentShader = createLandscapeFragmentShader(outlineKind);
      this.material.needsUpdate = true;
      if (outlineKind !== 'none') {
        this.groundOutlineMaterial.fragmentShader = createLandscapeGroundFragmentShader(outlineKind);
        this.groundOutlineMaterial.needsUpdate = true;
      }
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
    for (const layer of ['living', 'refractory', 'trails'] as const) {
      const profile = visual.landscape[layer];
      uniforms[`${layer}HeightMode`].value = cellSizingModeToUniform(profile.mode);
      uniforms[`${layer}HeightRange`].value.set(profile.minHeight, profile.maxHeight);
    }
    uniforms.regionAColor.value.set(...overlay.regionAColor);
    uniforms.regionBColor.value.set(...overlay.regionBColor);
    applyRuleSplitSelectorUniforms(this.material, split.selector);
    applyRuleSplitSelectorUniforms(this.groundOutlineMaterial, split.selector);
    this.groundMaterial.uniforms.backgroundColor.value.set(...visual.backgroundColor);
    this.groundOutlineMaterial.uniforms.backgroundColor.value.set(...visual.backgroundColor);
    this.ground.material = overlay.visible ? this.groundOutlineMaterial : this.groundMaterial;
    camera.updateMatrixWorld();
    this.viewLightDirection.copy(LIGHT_DIRECTION).transformDirection(camera.matrixWorldInverse);
    renderer.getClearColor(this.previousClearColor);
    const previousClearAlpha = renderer.getClearAlpha();
    renderer.setRenderTarget(null);
    // Composed textures already contain display RGB; the renderer converts clear colors.
    this.backgroundClearColor.setRGB(...visual.backgroundColor, SRGBColorSpace);
    renderer.setClearColor(this.backgroundClearColor, 1);
    try {
      renderer.render(this.scene, camera);
    } finally {
      renderer.setClearColor(this.previousClearColor, previousClearAlpha);
    }
    this.cameraController.markPresented();
  }

  dispose() {
    this.cameraController.dispose();
    this.geometry.dispose();
    this.material.dispose();
    this.ground.geometry.dispose();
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
