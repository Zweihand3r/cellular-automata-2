import {
  GLSL3, Matrix4, Mesh, RawShaderMaterial, SphereGeometry, Vector2, Vector3,
  type Camera, type Texture, type WebGLRenderer,
} from 'three';
import { SCENE_CLAY_COLOR, SCENE_LIGHT_DIRECTION, SCENE_SHADOW_MAP_SIZES } from '../../../constants/scene';
import { MAX_SMOOTH_SURFACE_SEGMENTS } from '../../../constants/surface';
import { hexToRgb } from '../../../constants/visualPresets';
import {
  createPlanetLandscapeFragmentShader,
  createPlanetLandscapeVertexShader,
} from '../../shaders/planetLandscape';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';
import { sceneShadowDepthFragmentShader } from '../../shaders/sceneShadow';
import type { EngineRegionOverlaySettings, EngineRuleSplitSettings, EngineVisualSettings } from '../engineTypes';
import { getRegionalRuleStateCountSelectorKind } from '../ruleSplitConfiguration';
import { applyRuleSplitSelectorUniforms, createRuleSplitSelectorMaterialUniforms } from './ruleSplitUniforms';
import { SceneShadowPass } from './SceneShadowPass';
import { SurfaceMapPass } from './SurfaceMapPass';
import { createSurfaceHeightUniforms, updateSurfaceHeightUniforms } from './surfaceHeightUniforms';

const LIGHT_DIRECTION = new Vector3(...SCENE_LIGHT_DIRECTION).normalize();
const CLAY_COLOR = hexToRgb(SCENE_CLAY_COLOR);

export class PlanetLandscape {
  readonly surface: Mesh<SphereGeometry, RawShaderMaterial>;
  readonly mood: Mesh<SphereGeometry, RawShaderMaterial>;
  private readonly material: RawShaderMaterial;
  private readonly moodMaterial: RawShaderMaterial;
  private readonly maps: SurfaceMapPass;
  private shadows: SceneShadowPass | null = null;
  private readonly gridSize = new Vector2();
  private shaderKey = '';

  constructor(split: EngineRuleSplitSettings, width: number, height: number) {
    this.gridSize.set(width, height);
    this.material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: createPlanetLandscapeVertexShader(),
      fragmentShader: createPlanetLandscapeFragmentShader('none', false),
      uniforms: {
        ...createSurfaceHeightUniforms(this.gridSize),
        ...createRuleSplitSelectorMaterialUniforms(split.selector),
        colorTexture: { value: null },
        heightTexture: { value: null },
        blendedColorTexture: { value: null },
        heightScale: { value: Math.PI / height },
        backgroundColor: { value: new Vector3() },
        sceneClayEnabled: { value: false },
        sceneClayColor: { value: new Vector3(...CLAY_COLOR) },
        lightDirection: { value: new Vector3() },
        regionAColor: { value: new Vector3() },
        regionBColor: { value: new Vector3() },
        sceneShadowsEnabled: { value: false },
        sceneShadowMap: { value: null },
        sceneShadowMatrix: { value: new Matrix4() },
        sceneShadowBias: { value: 0 },
        sceneShadowNormalBias: { value: 0 },
        sceneShadowTexelSize: { value: new Vector2(1, 1) },
      },
    });
    this.moodMaterial = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: createPlanetLandscapeVertexShader(false, false),
      fragmentShader: createPlanetLandscapeFragmentShader('none', false, false, false),
      uniforms: this.material.uniforms,
    });
    this.surface = new Mesh(createPlanetLandscapeGeometry(width, height), this.material);
    this.mood = new Mesh(new SphereGeometry(1, 96, 48), this.moodMaterial);
    this.surface.frustumCulled = this.mood.frustumCulled = false;
    this.surface.renderOrder = 1;
    this.maps = new SurfaceMapPass(this.material, true);
  }

  invalidate() {
    this.maps.invalidate();
    this.shadows?.invalidate();
  }

  update(
    renderer: WebGLRenderer,
    state: Texture,
    colors: Texture,
    width: number,
    height: number,
    visual: EngineVisualSettings,
    split: EngineRuleSplitSettings,
    overlay: EngineRegionOverlaySettings,
    camera: Camera,
    radius: number,
  ) {
    if (this.gridSize.x !== width || this.gridSize.y !== height) {
      this.gridSize.set(width, height);
      this.surface.geometry.dispose();
      this.surface.geometry = createPlanetLandscapeGeometry(width, height);
      this.shadows?.dispose();
      this.shadows = null;
    }
    const composed = visual.outputMode !== 'state-texture';
    const shadowMapSize = visual.sceneShadowQuality === 'off' ? 0 : SCENE_SHADOW_MAP_SIZES[visual.sceneShadowQuality];
    const shadows = composed && shadowMapSize > 0;
    const blended = composed && !visual.sceneClayEnabled && visual.surfaceColorMode !== 'cells';
    const outline = overlay.visible ? getRuleSplitSelectorShaderKind(split.selector) : 'none';
    const shaderKey = `${shadows}|${blended}|${outline}`;
    if (shaderKey !== this.shaderKey) {
      this.material.vertexShader = createPlanetLandscapeVertexShader(shadows);
      this.material.fragmentShader = createPlanetLandscapeFragmentShader(outline, blended, shadows);
      this.material.needsUpdate = true;
      const moodFragmentShader = createPlanetLandscapeFragmentShader('none', blended, false, false);
      if (this.moodMaterial.fragmentShader !== moodFragmentShader) {
        this.moodMaterial.fragmentShader = moodFragmentShader;
        this.moodMaterial.needsUpdate = true;
      }
      this.shaderKey = shaderKey;
    }
    const uniforms = this.material.uniforms;
    updateSurfaceHeightUniforms(uniforms, state, visual, split);
    uniforms.colorTexture.value = colors;
    uniforms.heightScale.value = Math.PI / height;
    uniforms.sceneClayEnabled.value = composed && visual.sceneClayEnabled;
    uniforms.backgroundColor.value.set(...(uniforms.sceneClayEnabled.value ? CLAY_COLOR : visual.backgroundColor));
    uniforms.regionAColor.value.set(...overlay.regionAColor);
    uniforms.regionBColor.value.set(...overlay.regionBColor);
    uniforms.lightDirection.value.copy(LIGHT_DIRECTION).transformDirection(camera.matrixWorldInverse);
    applyRuleSplitSelectorUniforms(this.material, split.selector);
    this.maps.render(
      renderer, width, height, getRegionalRuleStateCountSelectorKind(visual.stateCount, split),
      visual.surfaceSmoothness,
      visual.surfaceColorMode === 'auto-blend' ? visual.surfaceSmoothness : visual.surfaceColorSmoothness,
      blended,
    );
    uniforms.heightTexture.value = this.maps.texture;
    uniforms.blendedColorTexture.value = this.maps.colorTexture;
    uniforms.sceneShadowsEnabled.value = shadows;
    if (shadows) {
      this.shadows ??= new SceneShadowPass(this.surface.geometry, this.material, LIGHT_DIRECTION, sceneShadowDepthFragmentShader);
      this.shadows.renderSphere(
        renderer, radius, this.surface.matrixWorld,
        shadowMapSize,
        uniforms.heightScale.value,
      );
      uniforms.sceneShadowMap.value = this.shadows.texture;
      uniforms.sceneShadowMatrix.value.copy(this.shadows.matrix);
      uniforms.sceneShadowBias.value = this.shadows.depthBias;
      uniforms.sceneShadowNormalBias.value = this.shadows.normalBias;
      uniforms.sceneShadowTexelSize.value.setScalar(1 / this.shadows.mapSize);
    } else {
      this.shadows?.dispose();
      this.shadows = null;
      uniforms.sceneShadowMap.value = null;
    }
  }

  dispose() {
    this.shadows?.dispose();
    this.maps.dispose();
    this.surface.geometry.dispose();
    this.mood.geometry.dispose();
    this.material.dispose();
    this.moodMaterial.dispose();
  }
}

export function createPlanetLandscapeGeometry(width: number, height: number) {
  const density = Math.min(2, MAX_SMOOTH_SURFACE_SEGMENTS / Math.max(width, height));
  return new SphereGeometry(1, Math.max(8, Math.ceil(width * density)), Math.max(4, Math.ceil(height * density)));
}

export function getPlanetLandscapeRadius(height: number, visual: EngineVisualSettings) {
  const profiles = visual.surfaceHeights;
  const maximumHeight = visual.outputMode === 'state-texture'
    ? 1 : Math.max(profiles.living.maxHeight, profiles.refractory.maxHeight, profiles.trails.maxHeight);
  return 1 + maximumHeight * Math.PI / height;
}
