import {
  BoxGeometry,
  Color,
  DataTexture,
  EdgesGeometry,
  GLSL3,
  InstancedBufferGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  NearestFilter,
  RawShaderMaterial,
  RGBAFormat,
  Scene,
  UnsignedByteType,
  Vector2,
  Vector3,
} from 'three';
import { createVolumePreviewState } from '../../seeding/createVolumePreviewState';
import { volumeVoxelFragmentShader } from '../../shaders/volumeVoxelFragment';
import { volumeVoxelVertexShader } from '../../shaders/volumeVoxelVertex';
import type { VolumePreviewSettings } from '../volumeEngineTypes';

const LIGHT_DIRECTION = new Vector3(0.55, 0.9, 0.4).normalize();

export class VolumeVoxelPresenter {
  private readonly scene: Scene;
  private mesh: Mesh<InstancedBufferGeometry, RawShaderMaterial> | null = null;
  private bounds: LineSegments<EdgesGeometry, LineBasicMaterial> | null = null;
  private stateTexture: DataTexture | null = null;
  private stateKey = '';

  constructor(scene: Scene) {
    this.scene = scene;
  }

  setPreviewSettings(settings: VolumePreviewSettings) {
    const stateKey = createStateKey(settings);

    if (stateKey !== this.stateKey) {
      this.replaceVolume(settings);
      this.stateKey = stateKey;
    }

    this.mesh?.material.uniforms.liveColor?.value.set(settings.liveColor);
    this.bounds?.material.color.set(settings.liveColor);
  }

  dispose() {
    this.disposeVolume();
  }

  private replaceVolume(settings: VolumePreviewSettings) {
    this.disposeVolume();

    const { data, layout } = createVolumePreviewState(settings);
    const stateTexture = new DataTexture(
      data,
      layout.atlasWidth,
      layout.atlasHeight,
      RGBAFormat,
      UnsignedByteType,
    );
    stateTexture.magFilter = NearestFilter;
    stateTexture.minFilter = NearestFilter;
    stateTexture.generateMipmaps = false;
    stateTexture.needsUpdate = true;
    this.stateTexture = stateTexture;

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
    const material = new RawShaderMaterial({
      fragmentShader: volumeVoxelFragmentShader,
      glslVersion: GLSL3,
      uniforms: {
        atlasTiles: {
          value: new Vector2(layout.tileColumns, layout.tileRows),
        },
        cellScale: { value: cellScale },
        lightDirection: { value: LIGHT_DIRECTION.clone() },
        liveColor: { value: new Color(settings.liveColor) },
        stateTexture: { value: stateTexture },
        volumeSize: {
          value: new Vector3(
            layout.dimensions.width,
            layout.dimensions.height,
            layout.dimensions.depth,
          ),
        },
      },
      vertexShader: volumeVoxelVertexShader,
    });
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);

    const volumeScale = {
      x: layout.dimensions.width / maxDimension,
      y: layout.dimensions.height / maxDimension,
      z: layout.dimensions.depth / maxDimension,
    };
    const boundsSource = new BoxGeometry(
      volumeScale.x * 2,
      volumeScale.y * 2,
      volumeScale.z * 2,
    );
    const boundsGeometry = new EdgesGeometry(boundsSource);
    boundsSource.dispose();
    const boundsMaterial = new LineBasicMaterial({
      color: new Color(settings.liveColor),
      depthWrite: false,
      opacity: 0.26,
      transparent: true,
    });
    this.bounds = new LineSegments(boundsGeometry, boundsMaterial);
    this.scene.add(this.bounds);
  }

  private disposeVolume() {
    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
      this.mesh = null;
    }

    if (this.bounds) {
      this.scene.remove(this.bounds);
      this.bounds.geometry.dispose();
      this.bounds.material.dispose();
      this.bounds = null;
    }

    this.stateTexture?.dispose();
    this.stateTexture = null;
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

function createStateKey({
  gridDimensions,
  seedValue,
}: VolumePreviewSettings) {
  return [
    gridDimensions.width,
    gridDimensions.height,
    gridDimensions.depth,
    seedValue,
  ].join(':');
}
