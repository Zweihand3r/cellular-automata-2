import {
  BoxGeometry,
  Color,
  GLSL3,
  InstancedBufferGeometry,
  MathUtils,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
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
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { DisplayMode } from '../../../constants/displayModes';
import {
  DEFAULT_LANDSCAPE_CAMERA_PROJECTION,
  type LandscapeCameraProjection,
} from '../../../constants/landscape';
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
  private readonly orthographicCamera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10000);
  private readonly perspectiveCamera = new PerspectiveCamera(45, 1, 0.1, 10000);
  private camera: OrthographicCamera | PerspectiveCamera = this.perspectiveCamera;
  private cameraProjection: LandscapeCameraProjection = DEFAULT_LANDSCAPE_CAMERA_PROJECTION;
  private readonly controls: OrbitControls;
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
  private aspect = 1;
  private maximumHeight = 6;
  private shaderKey = '';
  private cameraChanged = true;
  private readonly handleCameraChange = () => { this.cameraChanged = true; };

  constructor(canvas: HTMLCanvasElement, split: EngineRuleSplitSettings, displayMode: DisplayMode) {
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enabled = displayMode === 'landscape';
    this.controls.enableDamping = true;
    this.controls.minZoom = 0.25;
    this.controls.maxZoom = 40;
    this.controls.maxPolarAngle = Math.PI * 0.5 - 0.02;
    this.controls.rotateSpeed = 0.65;
    this.controls.zoomSpeed = 0.8;
    this.controls.addEventListener('change', this.handleCameraChange);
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
    this.controls.enabled = mode === 'landscape';
  }

  setSize(width: number, height: number) {
    const previousSpan = this.orthographicCamera.top - this.orthographicCamera.bottom;
    this.aspect = width / Math.max(height, 1);
    this.updateFrustum();
    if (this.gridSize.x > 0 && this.camera instanceof PerspectiveCamera) {
      const span = this.orthographicCamera.top - this.orthographicCamera.bottom;
      this.camera.position.sub(this.controls.target).multiplyScalar(span / previousSpan).add(this.controls.target);
    }
    this.cameraChanged = true;
  }

  updateCamera() {
    if (!this.controls.enabled) return false;
    this.controls.update();
    return this.cameraChanged;
  }

  resetCamera() {
    const damping = this.controls.enableDamping;
    this.controls.enableDamping = false;
    this.controls.update();
    this.controls.target.set(0, this.maximumHeight * 0.25, 0);
    const distance = this.updateFrustum();
    this.camera.position.copy(this.controls.target).add(
      new Vector3(0.85, 1.1, 1.1).normalize().multiplyScalar(distance),
    );
    this.camera.zoom = 1;
    this.camera.lookAt(this.controls.target);
    this.camera.updateProjectionMatrix();
    this.controls.saveState();
    this.controls.reset();
    this.controls.enableDamping = damping;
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
    const heightChanged = this.maximumHeight !== maximumHeight;
    this.maximumHeight = maximumHeight;
    if (gridChanged) {
      this.gridSize.set(width, height);
      this.geometry.instanceCount = width * height;
      this.ground.scale.set(width, height, 1);
      this.resetCamera();
    } else if (heightChanged) {
      this.updateClippingPlanes();
    }
    this.setCameraProjection(visual.landscapeCameraProjection);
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
    this.camera.updateMatrixWorld();
    this.viewLightDirection.copy(LIGHT_DIRECTION).transformDirection(this.camera.matrixWorldInverse);
    renderer.getClearColor(this.previousClearColor);
    const previousClearAlpha = renderer.getClearAlpha();
    renderer.setRenderTarget(null);
    // Composed textures already contain display RGB; the renderer converts clear colors.
    this.backgroundClearColor.setRGB(...visual.backgroundColor, SRGBColorSpace);
    renderer.setClearColor(this.backgroundClearColor, 1);
    try {
      renderer.render(this.scene, this.camera);
    } finally {
      renderer.setClearColor(this.previousClearColor, previousClearAlpha);
    }
    this.cameraChanged = false;
  }

  dispose() {
    this.controls.removeEventListener('change', this.handleCameraChange);
    this.controls.dispose();
    this.geometry.dispose();
    this.material.dispose();
    this.ground.geometry.dispose();
    this.groundMaterial.dispose();
    this.groundOutlineMaterial.dispose();
  }

  private updateFrustum() {
    const span = Math.max(this.gridSize.x, this.gridSize.y, 1) * 1.55 + this.maximumHeight * 2;
    const verticalSpan = span / Math.min(this.aspect, 1);
    this.orthographicCamera.left = -verticalSpan * this.aspect * 0.5;
    this.orthographicCamera.right = verticalSpan * this.aspect * 0.5;
    this.orthographicCamera.top = verticalSpan * 0.5;
    this.orthographicCamera.bottom = -verticalSpan * 0.5;
    this.perspectiveCamera.aspect = this.aspect;
    const distance = verticalSpan / (2 * Math.tan(MathUtils.degToRad(this.perspectiveCamera.fov) * 0.5));
    this.controls.minDistance = Math.max(0.25, distance / 40);
    this.controls.maxDistance = distance * 4;
    this.updateClippingPlanes();
    return distance;
  }

  private updateClippingPlanes() {
    const worldSpan = Math.max(this.gridSize.x, this.gridSize.y, this.maximumHeight * 2, 1);
    const far = Math.max(worldSpan * 10, this.controls.maxDistance + worldSpan * 2);
    for (const camera of [this.orthographicCamera, this.perspectiveCamera]) {
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  }

  private setCameraProjection(projection: LandscapeCameraProjection) {
    if (projection === this.cameraProjection) return;
    const damping = this.controls.enableDamping;
    this.controls.enableDamping = false;
    this.controls.update();
    const previous = this.camera;
    const target = this.controls.target;
    const visibleHeight = previous instanceof OrthographicCamera
      ? (previous.top - previous.bottom) / previous.zoom
      : 2 * previous.position.distanceTo(target)
        * Math.tan(MathUtils.degToRad(previous.fov) * 0.5) / previous.zoom;

    this.camera = projection === 'perspective' ? this.perspectiveCamera : this.orthographicCamera;
    this.cameraProjection = projection;
    this.camera.position.copy(previous.position);
    this.camera.quaternion.copy(previous.quaternion);
    this.controls.object = this.camera;
    // Match the vertical span at the orbit target when changing projection.
    if (this.camera instanceof OrthographicCamera) {
      this.camera.zoom = (this.camera.top - this.camera.bottom) / visibleHeight;
    } else {
      this.camera.zoom = 1;
      const distance = visibleHeight / (2 * Math.tan(MathUtils.degToRad(this.camera.fov) * 0.5));
      const direction = previous.position.clone().sub(target).normalize();
      this.camera.position.copy(target).addScaledVector(direction, distance);
    }
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.controls.enableDamping = damping;
    this.cameraChanged = true;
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
