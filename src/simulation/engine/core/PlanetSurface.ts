import {
  GLSL3, InstancedBufferGeometry, Matrix4, Mesh, RawShaderMaterial, SphereGeometry, Vector2, Vector3,
  type BufferGeometry, type Camera, type Texture, type WebGLRenderer,
} from 'three';
import { SCENE_CLAY_COLOR, SCENE_LIGHT_DIRECTION, SCENE_SHADOW_MAP_SIZES } from '../../../constants/scene';
import { MAX_SMOOTH_SURFACE_SEGMENTS, type SurfaceType } from '../../../constants/surface';
import { hexToRgb } from '../../../constants/visualPresets';
import {
  createPlanetLandscapeFragmentShader,
  createPlanetLandscapeVertexShader,
} from '../../shaders/planetLandscape';
import { createPlanetColumnVertexShader } from '../../shaders/planetColumns';
import type { PlanetMoodSourceKind } from '../../shaders/planet';
import { createSurfaceFragmentShader } from '../../shaders/surfaceFragment';
import { getRuleSplitSelectorShaderKind } from '../../shaders/ruleSplitSelector';
import { sceneShadowDepthFragmentShader } from '../../shaders/sceneShadow';
import type { EngineRegionOverlaySettings, EngineRuleSplitSettings, EngineVisualSettings } from '../engineTypes';
import { getRegionalPresentationSelectorKind } from '../ruleSplitConfiguration';
import { applyRuleSplitSelectorUniforms, createRuleSplitSelectorMaterialUniforms } from './ruleSplitUniforms';
import { SceneShadowPass } from '../../shadows/SceneShadowPass';
import { SurfaceMapPass } from './SurfaceMapPass';
import { createSurfaceHeightUniforms, updateSurfaceHeightUniforms } from './surfaceHeightUniforms';
import { createColumnSurfaceGeometry } from './columnSurfaceGeometry';

const LIGHT_DIRECTION = new Vector3(...SCENE_LIGHT_DIRECTION).normalize();
const CLAY_COLOR = hexToRgb(SCENE_CLAY_COLOR);

export class PlanetSurface {
  readonly type: SurfaceType;
  readonly surface: Mesh<BufferGeometry, RawShaderMaterial>;
  private readonly material: RawShaderMaterial;
  private blended = false;
  private readonly maps: SurfaceMapPass;
  private shadows: SceneShadowPass | null = null;
  private readonly gridSize = new Vector2();
  private shaderKey = '';

  constructor(split: EngineRuleSplitSettings, width: number, height: number, type: SurfaceType) {
    this.type = type;
    this.gridSize.set(width, height);
    this.material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: type === 'smooth' ? createPlanetLandscapeVertexShader() : createPlanetColumnVertexShader(),
      fragmentShader: type === 'smooth'
        ? createPlanetLandscapeFragmentShader('none', false) : createSurfaceFragmentShader('none', { planet: true }),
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
        sceneNightAmount: { value: 0 },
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
    const geometry = type === 'smooth' ? createPlanetLandscapeGeometry(width, height) : createColumnSurfaceGeometry();
    if (geometry instanceof InstancedBufferGeometry) geometry.instanceCount = width * height;
    this.surface = new Mesh(geometry, this.material);
    this.surface.frustumCulled = false;
    this.surface.renderOrder = 1;
    this.maps = new SurfaceMapPass(this.material, true);
  }

  /** Grid-space inputs for the atmosphere's mood map, matching this surface's colors. */
  get moodSource() {
    const uniforms = this.material.uniforms;
    let kind: PlanetMoodSourceKind = 'columns';
    if (this.type === 'smooth') kind = this.blended ? 'landscape-blended' : 'landscape';
    return {
      kind,
      colorTexture: uniforms.colorTexture.value as Texture | null,
      heightTexture: this.maps.texture,
      blendedColorTexture: this.maps.colorTexture,
      backgroundColor: uniforms.backgroundColor.value as Vector3,
      clay: uniforms.sceneClayEnabled.value as boolean,
      rawStateOutput: uniforms.rawStateOutput.value as boolean,
    };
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
      if (this.surface.geometry instanceof InstancedBufferGeometry) {
        this.surface.geometry.instanceCount = width * height;
        this.shadows?.invalidate();
      } else {
        this.surface.geometry.dispose();
        this.surface.geometry = createPlanetLandscapeGeometry(width, height);
        this.shadows?.dispose();
        this.shadows = null;
      }
    }
    const composed = visual.outputMode !== 'state-texture';
    const shadowMapSize = visual.sceneShadowQuality === 'off' ? 0 : SCENE_SHADOW_MAP_SIZES[visual.sceneShadowQuality];
    const shadows = composed && shadowMapSize > 0;
    const smooth = this.type === 'smooth';
    const blended = smooth && composed && !visual.sceneClayEnabled && visual.surfaceColorMode !== 'cells';
    this.blended = blended;
    const smoothness = smooth ? visual.surfaceSmoothness : 0;
    const colorSmoothness = visual.surfaceColorMode === 'auto-blend' ? smoothness : visual.surfaceColorSmoothness;
    const outline = overlay.visible ? getRuleSplitSelectorShaderKind(split.selector) : 'none';
    const shaderKey = `${shadows}|${blended}|${outline}`;
    if (shaderKey !== this.shaderKey) {
      this.material.vertexShader = smooth ? createPlanetLandscapeVertexShader(shadows) : createPlanetColumnVertexShader(shadows);
      this.material.fragmentShader = smooth
        ? createPlanetLandscapeFragmentShader(outline, blended, shadows)
        : createSurfaceFragmentShader(outline, { shadows, planet: true });
      this.material.needsUpdate = true;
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
    uniforms.sceneNightAmount.value = visual.sceneNightAmount;
    applyRuleSplitSelectorUniforms(this.material, split.selector);
    this.maps.render(
      renderer, width, height, getRegionalPresentationSelectorKind(visual.stateCount, split, visual),
      smoothness, blended ? colorSmoothness : 0, blended,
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
    this.material.dispose();
  }
}

export function createPlanetLandscapeGeometry(width: number, height: number) {
  const density = Math.min(2, MAX_SMOOTH_SURFACE_SEGMENTS / Math.max(width, height));
  return new SphereGeometry(1, Math.max(8, Math.ceil(width * density)), Math.max(4, Math.ceil(height * density)));
}

export function getPlanetSurfaceRadius(height: number, visual: EngineVisualSettings) {
  const profiles = visual.surfaceHeights;
  const maximumHeight = visual.outputMode === 'state-texture'
    ? 1 : Math.max(profiles.living.maxHeight, profiles.refractory.maxHeight, profiles.trails.maxHeight);
  return 1 + maximumHeight * Math.PI / height;
}
