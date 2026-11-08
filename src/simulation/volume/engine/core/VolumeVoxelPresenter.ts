import {
  BoxGeometry,
  BufferGeometry,
  Color,
  EdgesGeometry,
  Float32BufferAttribute,
  GLSL3,
  InstancedBufferGeometry,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  RawShaderMaterial,
  Scene,
  type Texture,
  Vector2,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { MAX_LINEAGES } from '../../../../constants/lineages';
import {
  MAX_AGE_GRADIENT_STOPS,
  type CompiledGradient,
} from '../../../../constants/visualPresets';
import { SCENE_CLAY_COLOR, SCENE_SHADOW_MAP_SIZES } from '../../../../constants/scene';
import { VOLUME_LIGHT_DIRECTION } from '../../../../constants/volumeDefaults';
import { cellSizingModeToUniform } from '../../../shaders/cellSizing';
import { SceneShadowPass } from '../../../shadows/SceneShadowPass';
import type { VolumeAtlasLayout } from '../../atlas/volumeAtlasLayout';
import { createVolumeVoxelFragmentShader } from '../../shaders/volumeVoxelFragment';
import { createVolumeVoxelVertexShader } from '../../shaders/volumeVoxelVertex';
import type { VolumeEngineSettings } from '../volumeEngineTypes';
import { VolumeGround } from './VolumeGround';

const LIGHT_DIRECTION = new Vector3(...VOLUME_LIGHT_DIRECTION).normalize();

export class VolumeVoxelPresenter {
  private readonly scene: Scene;
  private mesh: Mesh<InstancedBufferGeometry, RawShaderMaterial> | null = null;
  private bounds: LineSegments<BufferGeometry, LineBasicMaterial> | null = null;
  private lineageColorsEnabled = false;
  private cellSizingActive = false;
  private clayActive = false;
  // 0 while shadows are Off: no shadow shader variant, pass, or map.
  private shadowMapSize = 0;
  private shadows: SceneShadowPass | null = null;
  private boundingRadius = 1;
  private volumeHalfHeight = 1;
  private readonly ground: VolumeGround;
  private volumeKey = '';
  private boundsKey = '';

  constructor(scene: Scene) {
    this.scene = scene;
    this.ground = new VolumeGround(scene);
  }

  setVolume(
    layout: VolumeAtlasLayout,
    stateTexture: Texture,
    settings: VolumeEngineSettings,
  ) {
    const volumeKey = createVolumeKey(layout);

    if (volumeKey !== this.volumeKey) {
      this.replaceVoxelMesh(layout, stateTexture, settings);
      this.volumeKey = volumeKey;
    }

    const boundsKey = createBoundsKey(layout, settings.worldShape);

    if (boundsKey !== this.boundsKey) {
      this.replaceBounds(layout, settings);
      this.boundsKey = boundsKey;
    }

    this.setStateTexture(stateTexture);
    this.setPresentationSettings(settings);
  }

  setStateTexture(stateTexture: Texture) {
    if (this.mesh) {
      this.mesh.material.uniforms.stateTexture.value = stateTexture;
      // Cells may have changed even when the texture object is the same.
      this.shadows?.invalidate();
    }
  }

  /** Refreshes the fixed-sun shadow map when visible cells changed. Off does no work. */
  renderShadows(renderer: WebGLRenderer) {
    if (!this.mesh || this.shadowMapSize === 0) {
      return;
    }

    const uniforms = this.mesh.material.uniforms;
    // The light is fixed in world space, so camera moves never invalidate the map.
    this.shadows ??= new SceneShadowPass(
      this.mesh.geometry,
      this.mesh.material,
      LIGHT_DIRECTION,
    );
    this.shadows.renderSphere(
      renderer,
      this.boundingRadius,
      this.mesh.matrixWorld,
      this.shadowMapSize,
      uniforms.cellScale.value as number,
      this.ground.receiverPlaneY,
    );
    uniforms.sceneShadowMap.value = this.shadows.texture;
    uniforms.sceneShadowMatrix.value.copy(this.shadows.matrix);
    uniforms.sceneShadowBias.value = this.shadows.depthBias;
    uniforms.sceneShadowNormalBias.value = this.shadows.normalBias;
    uniforms.sceneShadowTexelSize.value.setScalar(1 / this.shadows.mapSize);
    this.ground.applyShadowMap(this.shadows);
  }

  setCameraDirection(direction: Vector3) {
    if (!this.mesh) {
      return;
    }

    const uniforms = this.mesh.material.uniforms;
    const volumeSize = uniforms.volumeSize.value as Vector3;
    const traversalOrigin = uniforms.traversalOrigin.value as Vector3;
    const traversalStep = uniforms.traversalStep.value as Vector3;

    traversalOrigin.set(
      direction.x < 0 ? volumeSize.x - 1 : 0,
      direction.y < 0 ? volumeSize.y - 1 : 0,
      direction.z < 0 ? volumeSize.z - 1 : 0,
    );
    traversalStep.set(
      direction.x < 0 ? -1 : 1,
      direction.y < 0 ? -1 : 1,
      direction.z < 0 ? -1 : 1,
    );
  }

  setPresentationSettings(settings: VolumeEngineSettings) {
    if (this.mesh) {
      const lineageColorsEnabled = hasVolumeLineageColors(settings);
      const cellSizingActive = isVolumeCellSizingActive(settings);
      const clayActive = isVolumeClayActive(settings);
      const shadowMapSize = getVolumeShadowMapSize(settings);
      const shadowsActive = shadowMapSize > 0;

      if (
        lineageColorsEnabled !== this.lineageColorsEnabled ||
        cellSizingActive !== this.cellSizingActive ||
        clayActive !== this.clayActive ||
        shadowsActive !== (this.shadowMapSize > 0)
      ) {
        this.lineageColorsEnabled = lineageColorsEnabled;
        this.cellSizingActive = cellSizingActive;
        this.clayActive = clayActive;
        this.mesh.material.fragmentShader = createVolumeVoxelFragmentShader(
          lineageColorsEnabled,
          shadowsActive,
          clayActive,
        );
        this.mesh.material.vertexShader =
          createVolumeVoxelVertexShader(
            lineageColorsEnabled,
            cellSizingActive,
            shadowsActive,
          );
        this.mesh.material.needsUpdate = true;
      }

      this.shadowMapSize = shadowMapSize;
      // Off releases the map; any presentation change can change which cells cast.
      if (shadowsActive) {
        this.shadows?.invalidate();
      } else {
        this.disposeShadows();
      }
      this.ground.sync(
        settings,
        this.volumeHalfHeight,
        this.boundingRadius,
        shadowsActive,
      );

      this.mesh.material.uniforms.ageLayerEnabled.value =
        settings.visualLayers.age;
      this.mesh.material.uniforms.monoColorEnabled.value =
        settings.monoColorEnabled;
      this.mesh.material.uniforms.refractoryLayerEnabled.value =
        settings.visualLayers.refractory;
      this.mesh.material.uniforms.trailsLayerEnabled.value =
        settings.visualLayers.trails;
      this.mesh.material.uniforms.trailAfterRefractory.value =
        settings.trailOnset === 'after-refractory';
      this.mesh.material.uniforms.ageColors.value =
        createVolumeGradientColorUniforms(settings.ageGradient);
      this.mesh.material.uniforms.agePositions.value =
        createVolumeGradientPositionUniforms(settings.ageGradient);
      this.mesh.material.uniforms.ageStopCount.value =
        settings.ageGradient.colors.length;
      this.mesh.material.uniforms.refractoryColors.value =
        createVolumeGradientColorUniforms(
          settings.refractoryGradient,
        );
      this.mesh.material.uniforms.refractoryPositions.value =
        createVolumeGradientPositionUniforms(
          settings.refractoryGradient,
        );
      this.mesh.material.uniforms.refractoryStopCount.value =
        settings.refractoryGradient.colors.length;
      this.mesh.material.uniforms.trailColors.value =
        createVolumeGradientColorUniforms(settings.trailGradient);
      this.mesh.material.uniforms.trailPositions.value =
        createVolumeGradientPositionUniforms(settings.trailGradient);
      this.mesh.material.uniforms.trailStopCount.value =
        settings.trailGradient.colors.length;
      this.mesh.material.uniforms.stateCount.value = settings.stateCount;
      this.mesh.material.uniforms.lineageColors.value =
        createVolumeLineageColorUniforms(settings.lineageColors);
      this.mesh.material.uniforms.lineageMixAmount.value =
        settings.lineageMixAmount;
      if (cellSizingActive) {
        syncCellSizingUniforms(this.mesh.material, settings);
      }
      this.mesh.material.uniforms.seedInspectionAxis.value =
        getSeedInspectionAxisValue(settings.seedInspectionAxis);
      this.mesh.material.uniforms.seedInspectionMode.value =
        settings.seedDesignerPreviewActive
          ? getSeedInspectionModeValue(settings.seedInspectionMode)
          : 0;
      this.mesh.material.uniforms.seedInspectionPosition.value =
        settings.seedInspectionPosition;
      this.mesh.material.uniforms.seedPreviewActive.value =
        settings.seedDesignerPreviewActive;
      this.mesh.material.uniforms.seedPreviewShowsAgeStamp.value =
        seedPreviewShowsAgeStamp(settings);
    }

    this.mesh?.material.uniforms.monoColor?.value.set(settings.monoColor);
    if (this.bounds) {
      this.bounds.material.color.set(settings.monoColor);
      this.bounds.visible = settings.boundsVisible;
    }
  }

  dispose() {
    this.disposeVoxelMesh();
    this.disposeBounds();
    this.ground.dispose();
  }

  private replaceVoxelMesh(
    layout: VolumeAtlasLayout,
    stateTexture: Texture,
    settings: VolumeEngineSettings,
  ) {
    this.disposeVoxelMesh();

    const maxDimension = Math.max(
      layout.dimensions.width,
      layout.dimensions.height,
      layout.dimensions.depth,
    );
    const cellScale = 2 / maxDimension;
    // The shadow map's light view fits this bounding sphere of the voxel box.
    this.boundingRadius = Math.hypot(
      layout.dimensions.width,
      layout.dimensions.height,
      layout.dimensions.depth,
    ) * cellScale / 2;
    this.volumeHalfHeight = layout.dimensions.height * cellScale / 2;
    const geometry = createVoxelGeometry(
      layout.dimensions.width *
      layout.dimensions.height *
      layout.dimensions.depth,
    );
    this.lineageColorsEnabled = hasVolumeLineageColors(settings);
    this.cellSizingActive = isVolumeCellSizingActive(settings);
    this.clayActive = isVolumeClayActive(settings);
    this.shadowMapSize = getVolumeShadowMapSize(settings);
    const material = new RawShaderMaterial({
      fragmentShader: createVolumeVoxelFragmentShader(
        this.lineageColorsEnabled,
        this.shadowMapSize > 0,
        this.clayActive,
      ),
      glslVersion: GLSL3,
      uniforms: {
        ageColors: {
          value: createVolumeGradientColorUniforms(
            settings.ageGradient,
          ),
        },
        agePositions: {
          value: createVolumeGradientPositionUniforms(
            settings.ageGradient,
          ),
        },
        ageStopCount: { value: settings.ageGradient.colors.length },
        ageLayerEnabled: { value: settings.visualLayers.age },
        atlasTiles: {
          value: new Vector2(layout.tileColumns, layout.tileRows),
        },
        cellScale: { value: cellScale },
        clayColor: { value: new Color(SCENE_CLAY_COLOR) },
        lightDirection: { value: LIGHT_DIRECTION.clone() },
        lineageColors: {
          value: createVolumeLineageColorUniforms(settings.lineageColors),
        },
        lineageMixAmount: { value: settings.lineageMixAmount },
        livingCellSizingMode: {
          value: cellSizingModeToUniform(settings.cellSizing.living.mode),
        },
        livingCellSizingRange: {
          value: createCellSizingRange(settings.cellSizing.living),
        },
        monoColor: { value: new Color(settings.monoColor) },
        monoColorEnabled: { value: settings.monoColorEnabled },
        refractoryColors: {
          value: createVolumeGradientColorUniforms(
            settings.refractoryGradient,
          ),
        },
        refractoryPositions: {
          value: createVolumeGradientPositionUniforms(
            settings.refractoryGradient,
          ),
        },
        refractoryStopCount: {
          value: settings.refractoryGradient.colors.length,
        },
        refractoryLayerEnabled: {
          value: settings.visualLayers.refractory,
        },
        refractoryCellSizingMode: {
          value: cellSizingModeToUniform(
            settings.cellSizing.refractory.mode,
          ),
        },
        refractoryCellSizingRange: {
          value: createCellSizingRange(settings.cellSizing.refractory),
        },
        sceneShadowBias: { value: 0 },
        sceneShadowMap: { value: null },
        sceneShadowMatrix: { value: new Matrix4() },
        sceneShadowNormalBias: { value: 0 },
        sceneShadowsEnabled: { value: true },
        sceneShadowTexelSize: { value: new Vector2(1, 1) },
        stateTexture: { value: stateTexture },
        stateCount: { value: settings.stateCount },
        seedInspectionAxis: {
          value: getSeedInspectionAxisValue(
            settings.seedInspectionAxis,
          ),
        },
        seedInspectionMode: {
          value: settings.seedDesignerPreviewActive
            ? getSeedInspectionModeValue(settings.seedInspectionMode)
            : 0,
        },
        seedInspectionPosition: {
          value: settings.seedInspectionPosition,
        },
        seedPreviewActive: {
          value: settings.seedDesignerPreviewActive,
        },
        seedPreviewShowsAgeStamp: {
          value: seedPreviewShowsAgeStamp(settings),
        },
        trailAfterRefractory: {
          value: settings.trailOnset === 'after-refractory',
        },
        trailColors: {
          value: createVolumeGradientColorUniforms(settings.trailGradient),
        },
        trailPositions: {
          value: createVolumeGradientPositionUniforms(settings.trailGradient),
        },
        trailStopCount: {
          value: settings.trailGradient.colors.length,
        },
        trailsLayerEnabled: { value: settings.visualLayers.trails },
        trailCellSizingMode: {
          value: cellSizingModeToUniform(settings.cellSizing.trails.mode),
        },
        trailCellSizingRange: {
          value: createCellSizingRange(settings.cellSizing.trails),
        },
        traversalOrigin: { value: new Vector3() },
        traversalStep: { value: new Vector3(1, 1, 1) },
        volumeSize: {
          value: new Vector3(
            layout.dimensions.width,
            layout.dimensions.height,
            layout.dimensions.depth,
          ),
        },
      },
      vertexShader: createVolumeVoxelVertexShader(
        this.lineageColorsEnabled,
        this.cellSizingActive,
        this.shadowMapSize > 0,
      ),
    });
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
  }

  private replaceBounds(
    layout: VolumeAtlasLayout,
    settings: VolumeEngineSettings,
  ) {
    this.disposeBounds();

    const maxDimension = Math.max(
      layout.dimensions.width,
      layout.dimensions.height,
      layout.dimensions.depth,
    );
    const boundsGeometry = createBoundsGeometry(
      layout,
      settings.worldShape,
      maxDimension,
    );
    const boundsMaterial = new LineBasicMaterial({
      color: new Color(settings.monoColor),
      depthWrite: false,
      opacity: 0.26,
      transparent: true,
    });
    this.bounds = new LineSegments(boundsGeometry, boundsMaterial);
    this.scene.add(this.bounds);
  }

  private disposeVoxelMesh() {
    // The shadow pass draws this mesh's geometry, so it goes with the mesh.
    this.disposeShadows();

    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
      this.mesh = null;
    }
  }

  private disposeShadows() {
    this.shadows?.dispose();
    this.shadows = null;

    if (this.mesh) {
      this.mesh.material.uniforms.sceneShadowMap.value = null;
    }
  }

  private disposeBounds() {
    if (this.bounds) {
      this.scene.remove(this.bounds);
      this.bounds.geometry.dispose();
      this.bounds.material.dispose();
      this.bounds = null;
    }
  }
}

function createVoxelGeometry(instanceCount: number) {
  const source = new BoxGeometry(1, 1, 1);
  const geometry = new InstancedBufferGeometry();

  geometry.setIndex(source.getIndex()?.clone() ?? null);
  geometry.setAttribute('position', source.getAttribute('position').clone());
  geometry.setAttribute('normal', source.getAttribute('normal').clone());
  geometry.instanceCount = instanceCount;
  source.dispose();

  return geometry;
}

function createVolumeKey(layout: VolumeAtlasLayout) {
  return [
    layout.dimensions.width,
    layout.dimensions.height,
    layout.dimensions.depth,
  ].join(':');
}

function createBoundsKey(
  layout: VolumeAtlasLayout,
  worldShape: VolumeEngineSettings['worldShape'],
) {
  return `${createVolumeKey(layout)}:${worldShape}`;
}

function createBoundsGeometry(
  layout: VolumeAtlasLayout,
  worldShape: VolumeEngineSettings['worldShape'],
  maxDimension: number,
) {
  if (worldShape === 'sphere') {
    const radius = Math.min(
      layout.dimensions.width,
      layout.dimensions.height,
      layout.dimensions.depth,
    ) / maxDimension;

    return createSphereBoundsGeometry(radius);
  }

  const boundsSource = new BoxGeometry(
    layout.dimensions.width / maxDimension * 2,
    layout.dimensions.height / maxDimension * 2,
    layout.dimensions.depth / maxDimension * 2,
  );
  const boundsGeometry = new EdgesGeometry(boundsSource);
  boundsSource.dispose();

  return boundsGeometry;
}

function createSphereBoundsGeometry(radius: number) {
  const segmentCount = 96;
  const positions: number[] = [];
  const addRingSegment = (
    startAngle: number,
    endAngle: number,
    plane: 'xy' | 'xz' | 'yz',
  ) => {
    const startCos = Math.cos(startAngle) * radius;
    const startSin = Math.sin(startAngle) * radius;
    const endCos = Math.cos(endAngle) * radius;
    const endSin = Math.sin(endAngle) * radius;

    if (plane === 'xy') {
      positions.push(
        startCos, startSin, 0,
        endCos, endSin, 0,
      );
    } else if (plane === 'xz') {
      positions.push(
        startCos, 0, startSin,
        endCos, 0, endSin,
      );
    } else {
      positions.push(
        0, startCos, startSin,
        0, endCos, endSin,
      );
    }
  };

  for (let segment = 0; segment < segmentCount; segment += 1) {
    const startAngle = segment / segmentCount * Math.PI * 2;
    const endAngle = (segment + 1) / segmentCount * Math.PI * 2;

    addRingSegment(startAngle, endAngle, 'xy');
    addRingSegment(startAngle, endAngle, 'xz');
    addRingSegment(startAngle, endAngle, 'yz');
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(positions, 3),
  );

  return geometry;
}

function hasVolumeLineageColors(settings: VolumeEngineSettings) {
  return (
    settings.indexedLineageCount > 1 &&
    !isVolumeClayActive(settings) &&
    (
      settings.lineageColorEnabled ||
      settings.seedDesignerPreviewActive
    )
  );
}

// The diagnostic Seed Designer preview keeps its own colors under Clay.
function isVolumeClayActive(settings: VolumeEngineSettings) {
  return settings.clayEnabled && !settings.seedDesignerPreviewActive;
}

function createVolumeLineageColorUniforms(colors: readonly string[]) {
  return Array.from({ length: MAX_LINEAGES }, (_, index) =>
    new Color(colors[index] ?? colors[0] ?? '#ffffff'),
  );
}

function createVolumeGradientColorUniforms(
  gradient: CompiledGradient,
) {
  return Array.from(
    { length: MAX_AGE_GRADIENT_STOPS },
    (_, index) => {
      const [red, green, blue] =
        gradient.colors[index] ?? [1, 1, 1];

      return new Color(red, green, blue).convertSRGBToLinear();
    },
  );
}

function createVolumeGradientPositionUniforms(
  gradient: CompiledGradient,
) {
  return Array.from(
    { length: MAX_AGE_GRADIENT_STOPS },
    (_, index) => gradient.positions[index] ?? 1,
  );
}

function isVolumeCellSizingActive(settings: VolumeEngineSettings) {
  return settings.cellSizingEnabled && !settings.seedDesignerPreviewActive;
}

function getVolumeShadowMapSize(settings: VolumeEngineSettings) {
  return settings.shadowQuality === 'off'
    ? 0
    : SCENE_SHADOW_MAP_SIZES[settings.shadowQuality];
}

function createCellSizingRange(
  profile: VolumeEngineSettings['cellSizing']['living'],
) {
  return new Vector2(profile.minFill, profile.maxFill);
}

function syncCellSizingUniforms(
  material: RawShaderMaterial,
  settings: VolumeEngineSettings,
) {
  material.uniforms.livingCellSizingMode.value =
    cellSizingModeToUniform(settings.cellSizing.living.mode);
  material.uniforms.livingCellSizingRange.value.set(
    settings.cellSizing.living.minFill,
    settings.cellSizing.living.maxFill,
  );
  material.uniforms.refractoryCellSizingMode.value =
    cellSizingModeToUniform(settings.cellSizing.refractory.mode);
  material.uniforms.refractoryCellSizingRange.value.set(
    settings.cellSizing.refractory.minFill,
    settings.cellSizing.refractory.maxFill,
  );
  material.uniforms.trailCellSizingMode.value =
    cellSizingModeToUniform(settings.cellSizing.trails.mode);
  material.uniforms.trailCellSizingRange.value.set(
    settings.cellSizing.trails.minFill,
    settings.cellSizing.trails.maxFill,
  );
}

function getSeedInspectionAxisValue(
  axis: VolumeEngineSettings['seedInspectionAxis'],
) {
  return { x: 0, y: 1, z: 2 }[axis];
}

function getSeedInspectionModeValue(
  mode: VolumeEngineSettings['seedInspectionMode'],
) {
  return { whole: 0, cutaway: 1, slice: 2 }[mode];
}

function seedPreviewShowsAgeStamp(settings: VolumeEngineSettings) {
  return (
    settings.seedDesignerPreviewActive &&
    settings.seedAgeStampMode !== 'none'
  );
}
