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
import {
  resolveLineageRuleStrategy,
  type LineageMutation,
  type LineageRuleStrategy,
} from '../../../lineageEncoding';
import {
  createVolumeAtlasLayout,
  type VolumeAtlasLayout,
} from '../../atlas/volumeAtlasLayout';
import { getVolumeWorldShapeValue } from '../../domain/volumeWorldDomain';
import { createVolumeSeedState } from '../../seeding/createVolumeSeedState';
import { volumeCopyFragmentShader } from '../../shaders/volumeCopyFragment';
import { volumeFullscreenVertexShader } from '../../shaders/volumeFullscreenVertex';
import { volumeLineageMutationFragmentShader } from '../../shaders/volumeLineageMutationFragment';
import { createVolumeSimulationFragmentShader } from '../../shaders/volumeSimulationFragment';
import { volumeStateCountMutationFragmentShader } from '../../shaders/volumeStateCountMutationFragment';
import { volumeWorldMaskFragmentShader } from '../../shaders/volumeWorldMaskFragment';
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
  private readonly lineageMutationMaterial: RawShaderMaterial;
  private readonly simulationMaterial: RawShaderMaterial;
  private readonly stateCountMutationMaterial: RawShaderMaterial;
  private readonly worldMaskMaterial: RawShaderMaterial;
  private readonly targets: VolumeSimulationTargets;
  private neighborhoodId: VolumeEngineSettings['neighborhoodId'];
  private lineageRuleStrategy: LineageRuleStrategy;
  private stateCount: number;

  constructor(renderer: WebGLRenderer, settings: VolumeEngineSettings) {
    this.renderer = renderer;
    this.layout = createVolumeAtlasLayout(settings.gridDimensions);
    this.targets = new VolumeSimulationTargets(this.layout);
    this.neighborhoodId = settings.neighborhoodId;
    this.lineageRuleStrategy = getVolumeLineageRuleStrategy(settings);
    this.stateCount = settings.stateCount;
    this.copyMaterial = new RawShaderMaterial({
      fragmentShader: volumeCopyFragmentShader,
      glslVersion: GLSL3,
      uniforms: {
        sourceTexture: { value: null },
      },
      vertexShader: volumeFullscreenVertexShader,
    });
    this.lineageMutationMaterial = new RawShaderMaterial({
      fragmentShader: volumeLineageMutationFragmentShader,
      glslVersion: GLSL3,
      uniforms: {
        lineageId: { value: 0 },
        mutationMode: { value: 0 },
        stateTexture: { value: this.targets.readTarget.texture },
      },
      vertexShader: volumeFullscreenVertexShader,
    });
    this.stateCountMutationMaterial = new RawShaderMaterial({
      fragmentShader: volumeStateCountMutationFragmentShader,
      glslVersion: GLSL3,
      uniforms: {
        stateCount: { value: settings.stateCount },
        stateTexture: { value: this.targets.readTarget.texture },
      },
      vertexShader: volumeFullscreenVertexShader,
    });
    this.worldMaskMaterial = new RawShaderMaterial({
      fragmentShader: volumeWorldMaskFragmentShader,
      glslVersion: GLSL3,
      uniforms: {
        atlasTiles: {
          value: new Vector2(
            this.layout.tileColumns,
            this.layout.tileRows,
          ),
        },
        stateTexture: { value: this.targets.readTarget.texture },
        volumeSize: {
          value: new Vector3(
            this.layout.dimensions.width,
            this.layout.dimensions.height,
            this.layout.dimensions.depth,
          ),
        },
        worldShape: {
          value: getVolumeWorldShapeValue(settings.worldShape),
        },
      },
      vertexShader: volumeFullscreenVertexShader,
    });
    this.simulationMaterial = new RawShaderMaterial({
      fragmentShader: createVolumeSimulationFragmentShader(
        settings.neighborhoodId,
        this.lineageRuleStrategy,
      ),
      glslVersion: GLSL3,
      uniforms: {
        ageLoop: { value: settings.ageLoop },
        ageStep: { value: settings.ageGradient.ageStep },
        atlasTiles: {
          value: new Vector2(
            this.layout.tileColumns,
            this.layout.tileRows,
          ),
        },
        birthMask: { value: createRuleMask(settings.birth) },
        selectedLineageId: { value: settings.selectedLineageId },
        stateCount: { value: settings.stateCount },
        stateTexture: { value: this.targets.readTarget.texture },
        survivalMask: { value: createRuleMask(settings.survival) },
        trailAfterRefractory: {
          value: settings.trailOnset === 'after-refractory',
        },
        trailLoop: { value: settings.trailLoop },
        trailStep: { value: settings.trailGradient.ageStep },
        volumeSize: {
          value: new Vector3(
            this.layout.dimensions.width,
            this.layout.dimensions.height,
            this.layout.dimensions.depth,
          ),
        },
        worldShape: {
          value: getVolumeWorldShapeValue(settings.worldShape),
        },
        wrapVolume: {
          value: settings.worldShape === 'cube' && settings.wrapVolume,
        },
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
    const lineageRuleStrategy = getVolumeLineageRuleStrategy(settings);
    const stateCountChanged = settings.stateCount !== this.stateCount;

    if (
      settings.neighborhoodId !== this.neighborhoodId ||
      lineageRuleStrategy !== this.lineageRuleStrategy
    ) {
      this.neighborhoodId = settings.neighborhoodId;
      this.lineageRuleStrategy = lineageRuleStrategy;
      this.simulationMaterial.fragmentShader =
        createVolumeSimulationFragmentShader(
          settings.neighborhoodId,
          lineageRuleStrategy,
        );
      this.simulationMaterial.needsUpdate = true;
    }

    this.simulationMaterial.uniforms.birthMask.value =
      createRuleMask(settings.birth);
    this.simulationMaterial.uniforms.ageLoop.value = settings.ageLoop;
    this.simulationMaterial.uniforms.ageStep.value =
      settings.ageGradient.ageStep;
    this.simulationMaterial.uniforms.survivalMask.value =
      createRuleMask(settings.survival);
    this.simulationMaterial.uniforms.trailAfterRefractory.value =
      settings.trailOnset === 'after-refractory';
    this.simulationMaterial.uniforms.trailLoop.value = settings.trailLoop;
    this.simulationMaterial.uniforms.trailStep.value =
      settings.trailGradient.ageStep;
    this.simulationMaterial.uniforms.selectedLineageId.value =
      settings.selectedLineageId;
    this.simulationMaterial.uniforms.stateCount.value =
      settings.stateCount;
    this.simulationMaterial.uniforms.worldShape.value =
      getVolumeWorldShapeValue(settings.worldShape);
    this.simulationMaterial.uniforms.wrapVolume.value =
      settings.worldShape === 'cube' && settings.wrapVolume;
    this.worldMaskMaterial.uniforms.worldShape.value =
      getVolumeWorldShapeValue(settings.worldShape);

    if (stateCountChanged) {
      this.normalizeStateCount(settings.stateCount);
      this.stateCount = settings.stateCount;
    }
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

  applyLineageMutation(mutation: LineageMutation) {
    this.lineageMutationMaterial.uniforms.lineageId.value =
      mutation.type === 'remove-indexed' ? mutation.lineageId : 0;
    this.lineageMutationMaterial.uniforms.mutationMode.value =
      mutation.type === 'reset-to-indexed' ? 1 : 0;
    this.lineageMutationMaterial.uniforms.stateTexture.value =
      this.targets.readTarget.texture;
    this.renderMaterial(
      this.lineageMutationMaterial,
      this.targets.writeTarget,
    );
    this.targets.swap();
    this.renderer.setRenderTarget(null);
  }

  applyWorldShapeMask() {
    this.worldMaskMaterial.uniforms.stateTexture.value =
      this.targets.readTarget.texture;
    this.renderMaterial(
      this.worldMaskMaterial,
      this.targets.writeTarget,
    );
    this.targets.swap();
    this.renderer.setRenderTarget(null);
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
    this.lineageMutationMaterial.dispose();
    this.simulationMaterial.dispose();
    this.stateCountMutationMaterial.dispose();
    this.worldMaskMaterial.dispose();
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

  private normalizeStateCount(stateCount: number) {
    this.stateCountMutationMaterial.uniforms.stateCount.value =
      stateCount;
    this.stateCountMutationMaterial.uniforms.stateTexture.value =
      this.targets.readTarget.texture;
    this.renderMaterial(
      this.stateCountMutationMaterial,
      this.targets.writeTarget,
    );
    this.targets.swap();
    this.renderer.setRenderTarget(null);
  }
}

function getVolumeLineageRuleStrategy(settings: VolumeEngineSettings) {
  return resolveLineageRuleStrategy({
    indexedLineageCount: settings.indexedLineageCount,
    lineageEncoding: 'indexed',
  });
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
