import {
  BoxGeometry,
  Color,
  EdgesGeometry,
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
import type { VolumeAtlasLayout } from '../../atlas/volumeAtlasLayout';
import { volumeVoxelFragmentShader } from '../../shaders/volumeVoxelFragment';
import { volumeVoxelVertexShader } from '../../shaders/volumeVoxelVertex';
import type { VolumeEngineSettings } from '../volumeEngineTypes';

const LIGHT_DIRECTION = new Vector3(0.55, 0.9, 0.4).normalize();

export class VolumeVoxelPresenter {
  private readonly scene: Scene;
  private mesh: Mesh<InstancedBufferGeometry, RawShaderMaterial> | null = null;
  private bounds: LineSegments<EdgesGeometry, LineBasicMaterial> | null = null;
  private stateKey = '';

  constructor(scene: Scene) {
    this.scene = scene;
  }

  setVolume(
    layout: VolumeAtlasLayout,
    stateTexture: Texture,
    settings: VolumeEngineSettings,
  ) {
    const stateKey = createStateKey(layout);

    if (stateKey !== this.stateKey) {
      this.replaceVolume(layout, stateTexture, settings);
      this.stateKey = stateKey;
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
      this.mesh.material.uniforms.colorMode.value =
        settings.colorMode === 'mono' ? 0 : 1;
    }

    this.mesh?.material.uniforms.liveColor?.value.set(settings.liveColor);
    this.bounds?.material.color.set(settings.liveColor);
  }

  dispose() {
    this.disposeVolume();
  }

  private replaceVolume(
    layout: VolumeAtlasLayout,
    stateTexture: Texture,
    settings: VolumeEngineSettings,
  ) {
    this.disposeVolume();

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
        colorMode: { value: settings.colorMode === 'mono' ? 0 : 1 },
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

function createStateKey(layout: VolumeAtlasLayout) {
  return [
    layout.dimensions.width,
    layout.dimensions.height,
    layout.dimensions.depth,
  ].join(':');
}
