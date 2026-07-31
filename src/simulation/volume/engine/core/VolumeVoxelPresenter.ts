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
  Mesh,
  RawShaderMaterial,
  Scene,
  type Texture,
  Vector2,
  Vector3,
} from 'three';
import { MAX_LINEAGES } from '../../../../constants/lineages';
import {
  MAX_AGE_GRADIENT_STOPS,
  type CompiledAgeGradient,
} from '../../../../constants/visualPresets';
import type { VolumeAtlasLayout } from '../../atlas/volumeAtlasLayout';
import { createVolumeVoxelFragmentShader } from '../../shaders/volumeVoxelFragment';
import { createVolumeVoxelVertexShader } from '../../shaders/volumeVoxelVertex';
import type { VolumeEngineSettings } from '../volumeEngineTypes';

const LIGHT_DIRECTION = new Vector3(0.55, 0.9, 0.4).normalize();

export class VolumeVoxelPresenter {
  private readonly scene: Scene;
  private mesh: Mesh<InstancedBufferGeometry, RawShaderMaterial> | null = null;
  private bounds: LineSegments<BufferGeometry, LineBasicMaterial> | null = null;
  private lineageColorsEnabled = false;
  private volumeKey = '';
  private boundsKey = '';

  constructor(scene: Scene) {
    this.scene = scene;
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
    }
  }

  setPresentationSettings(settings: VolumeEngineSettings) {
    if (this.mesh) {
      const lineageColorsEnabled = hasVolumeLineageColors(settings);

      if (lineageColorsEnabled !== this.lineageColorsEnabled) {
        this.lineageColorsEnabled = lineageColorsEnabled;
        this.mesh.material.fragmentShader =
          createVolumeVoxelFragmentShader(lineageColorsEnabled);
        this.mesh.material.vertexShader =
          createVolumeVoxelVertexShader(lineageColorsEnabled);
        this.mesh.material.needsUpdate = true;
      }

      this.mesh.material.uniforms.colorMode.value =
        settings.colorMode === 'mono' ? 0 : 1;
      this.mesh.material.uniforms.ageColors.value =
        createVolumeAgeColorUniforms(settings.ageGradient);
      this.mesh.material.uniforms.agePositions.value =
        createVolumeAgePositionUniforms(settings.ageGradient);
      this.mesh.material.uniforms.ageStopCount.value =
        settings.ageGradient.colors.length;
      this.mesh.material.uniforms.lineageColors.value =
        createVolumeLineageColorUniforms(settings.lineageColors);
      this.mesh.material.uniforms.lineageMixAmount.value =
        settings.lineageMixAmount;
      this.mesh.material.uniforms.voxelAgeSizingMode.value =
        settings.seedDesignerPreviewActive
          ? 0
          : getVoxelAgeSizingModeValue(settings.voxelAgeSizingMode);
      this.mesh.material.uniforms.voxelFill.value = settings.voxelFill;
      this.mesh.material.uniforms.voxelMinFill.value =
        settings.voxelMinFill;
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

    this.mesh?.material.uniforms.liveColor?.value.set(settings.liveColor);
    if (this.bounds) {
      this.bounds.material.color.set(settings.liveColor);
      this.bounds.visible = settings.boundsVisible;
    }
  }

  dispose() {
    this.disposeVoxelMesh();
    this.disposeBounds();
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
    const geometry = createVoxelGeometry(
      layout.dimensions.width *
      layout.dimensions.height *
      layout.dimensions.depth,
    );
    this.lineageColorsEnabled = hasVolumeLineageColors(settings);
    const material = new RawShaderMaterial({
      fragmentShader: createVolumeVoxelFragmentShader(
        this.lineageColorsEnabled,
      ),
      glslVersion: GLSL3,
      uniforms: {
        ageColors: {
          value: createVolumeAgeColorUniforms(settings.ageGradient),
        },
        agePositions: {
          value: createVolumeAgePositionUniforms(settings.ageGradient),
        },
        ageStopCount: { value: settings.ageGradient.colors.length },
        atlasTiles: {
          value: new Vector2(layout.tileColumns, layout.tileRows),
        },
        cellScale: { value: cellScale },
        colorMode: { value: settings.colorMode === 'mono' ? 0 : 1 },
        lightDirection: { value: LIGHT_DIRECTION.clone() },
        lineageColors: {
          value: createVolumeLineageColorUniforms(settings.lineageColors),
        },
        lineageMixAmount: { value: settings.lineageMixAmount },
        liveColor: { value: new Color(settings.liveColor) },
        stateTexture: { value: stateTexture },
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
        voxelAgeSizingMode: {
          value: settings.seedDesignerPreviewActive
            ? 0
            : getVoxelAgeSizingModeValue(settings.voxelAgeSizingMode),
        },
        voxelFill: { value: settings.voxelFill },
        voxelMinFill: { value: settings.voxelMinFill },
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
      color: new Color(settings.liveColor),
      depthWrite: false,
      opacity: 0.26,
      transparent: true,
    });
    this.bounds = new LineSegments(boundsGeometry, boundsMaterial);
    this.scene.add(this.bounds);
  }

  private disposeVoxelMesh() {
    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
      this.mesh = null;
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
    (
      settings.lineageColorEnabled ||
      settings.seedDesignerPreviewActive
    )
  );
}

function createVolumeLineageColorUniforms(colors: readonly string[]) {
  return Array.from({ length: MAX_LINEAGES }, (_, index) =>
    new Color(colors[index] ?? colors[0] ?? '#ffffff'),
  );
}

function createVolumeAgeColorUniforms(
  gradient: CompiledAgeGradient,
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

function createVolumeAgePositionUniforms(
  gradient: CompiledAgeGradient,
) {
  return Array.from(
    { length: MAX_AGE_GRADIENT_STOPS },
    (_, index) => gradient.positions[index] ?? 1,
  );
}

function getVoxelAgeSizingModeValue(
  mode: VolumeEngineSettings['voxelAgeSizingMode'],
) {
  const values: Record<
    VolumeEngineSettings['voxelAgeSizingMode'],
    number
  > = {
    constant: 0,
    grow: 1,
    shrink: 2,
    pulse: 3,
  };

  return values[mode];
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
