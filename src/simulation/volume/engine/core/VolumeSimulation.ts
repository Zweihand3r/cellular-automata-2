import {
  Color,
  DataTexture,
  GLSL3,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  RawShaderMaterial,
  RGBAFormat,
  Scene,
  UnsignedByteType,
  Vector2,
  Vector3,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';
import { DEFAULT_VOLUME_AGE_LENGTH } from '../../../../constants/volumeDefaults';
import {
  createVolumeAtlasLayout,
  type VolumeAtlasLayout,
} from '../../atlas/volumeAtlasLayout';
import { createVolumeSeedState } from '../../seeding/createVolumeSeedState';
import { volumeCopyFragmentShader } from '../../shaders/volumeCopyFragment';
import { volumeFullscreenVertexShader } from '../../shaders/volumeFullscreenVertex';
import { createVolumeSimulationFragmentShader } from '../../shaders/volumeSimulationFragment';
import type { VolumeEngineSettings } from '../volumeEngineTypes';
import { VolumeSimulationTargets } from './VolumeSimulationTargets';

export class VolumeSimulation {
  readonly layout: VolumeAtlasLayout;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly geometry = new PlaneGeometry(2, 2);
  private readonly mesh: Mesh<PlaneGeometry, RawShaderMaterial>;
  private readonly copyMaterial: RawShaderMaterial;
  private readonly simulationMaterial: RawShaderMaterial;
  private readonly targets: VolumeSimulationTargets;
  private neighborhoodId: VolumeEngineSettings['neighborhoodId'];

  constructor(renderer: WebGLRenderer, settings: VolumeEngineSettings) {
    this.renderer = renderer;
    this.layout = createVolumeAtlasLayout(settings.gridDimensions);
    this.targets = new VolumeSimulationTargets(this.layout);
    this.neighborhoodId = settings.neighborhoodId;
    this.copyMaterial = new RawShaderMaterial({
      fragmentShader: volumeCopyFragmentShader,
      glslVersion: GLSL3,
      uniforms: {
        sourceTexture: { value: null },
      },
      vertexShader: volumeFullscreenVertexShader,
    });
    this.simulationMaterial = new RawShaderMaterial({
      fragmentShader: createVolumeSimulationFragmentShader(
        settings.neighborhoodId,
      ),
      glslVersion: GLSL3,
      uniforms: {
        ageStep: { value: 1 / DEFAULT_VOLUME_AGE_LENGTH },
        atlasTiles: {
          value: new Vector2(
            this.layout.tileColumns,
            this.layout.tileRows,
          ),
        },
        birthMask: { value: createRuleMask(settings.birth) },
        stateTexture: { value: this.targets.readTarget.texture },
        survivalMask: { value: createRuleMask(settings.survival) },
        volumeSize: {
          value: new Vector3(
            this.layout.dimensions.width,
            this.layout.dimensions.height,
            this.layout.dimensions.depth,
          ),
        },
        wrapVolume: { value: settings.wrapVolume },
      },
      vertexShader: volumeFullscreenVertexShader,
    });
    this.mesh = new Mesh(this.geometry, this.copyMaterial);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
    this.setSettings(settings);
  }

  get stateTexture() {
    return this.targets.readTarget.texture;
  }

  setSettings(settings: VolumeEngineSettings) {
    if (settings.neighborhoodId !== this.neighborhoodId) {
      this.neighborhoodId = settings.neighborhoodId;
      this.simulationMaterial.fragmentShader =
        createVolumeSimulationFragmentShader(settings.neighborhoodId);
      this.simulationMaterial.needsUpdate = true;
    }

    this.simulationMaterial.uniforms.birthMask.value =
      createRuleMask(settings.birth);
    this.simulationMaterial.uniforms.survivalMask.value =
      createRuleMask(settings.survival);
    this.simulationMaterial.uniforms.wrapVolume.value = settings.wrapVolume;
  }

  step() {
    this.simulationMaterial.uniforms.stateTexture.value =
      this.targets.readTarget.texture;
    this.renderMaterial(
      this.simulationMaterial,
      this.targets.writeTarget,
    );
    this.targets.swap();
  }

  clear() {
    const previousClearColor = this.renderer.getClearColor(new Color());
    const previousClearAlpha = this.renderer.getClearAlpha();

    this.renderer.setClearColor(0x000000, 0);
    this.targets.forEach((target) => {
      this.renderer.setRenderTarget(target);
      this.renderer.clear();
    });
    this.renderer.setRenderTarget(null);
    this.renderer.setClearColor(previousClearColor, previousClearAlpha);
  }

  applySeed(settings: VolumeEngineSettings) {
    const { data } = createVolumeSeedState(settings);
    const seedTexture = new DataTexture(
      data,
      this.layout.atlasWidth,
      this.layout.atlasHeight,
      RGBAFormat,
      UnsignedByteType,
    );
    seedTexture.magFilter = NearestFilter;
    seedTexture.minFilter = NearestFilter;
    seedTexture.generateMipmaps = false;
    seedTexture.needsUpdate = true;
    this.copyMaterial.uniforms.sourceTexture.value = seedTexture;
    this.targets.forEach((target) => {
      this.renderMaterial(this.copyMaterial, target);
    });
    this.renderer.setRenderTarget(null);
    seedTexture.dispose();
  }

  dispose() {
    this.targets.dispose();
    this.copyMaterial.dispose();
    this.simulationMaterial.dispose();
    this.geometry.dispose();
  }

  private renderMaterial(
    material: RawShaderMaterial,
    target: WebGLRenderTarget,
  ) {
    this.mesh.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.scene, this.camera);
  }
}

function createRuleMask(counts: readonly number[]) {
  const mask = new Float32Array(27);

  counts.forEach((count) => {
    if (Number.isInteger(count) && count >= 0 && count < mask.length) {
      mask[count] = 1;
    }
  });

  return mask;
}
