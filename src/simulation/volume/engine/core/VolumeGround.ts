import {
  GLSL3,
  Matrix4,
  Mesh,
  PlaneGeometry,
  RawShaderMaterial,
  Vector2,
  Vector3,
  type Scene,
} from 'three';
import { hexToRgb } from '../../../../constants/visualPresets';
import { VOLUME_LIGHT_DIRECTION } from '../../../../constants/volumeDefaults';
import type { SceneShadowPass } from '../../../shadows/SceneShadowPass';
import {
  createVolumeGroundFragmentShader,
  createVolumeGroundVertexShader,
} from '../../shaders/volumeGround';
import type { VolumeEngineSettings } from '../volumeEngineTypes';
import { resolveVolumeBackdrop } from './volumeBackdrop';

const LIGHT_DIRECTION = new Vector3(...VOLUME_LIGHT_DIRECTION).normalize();
// Horizontal distance a shadow travels per unit of height above the floor.
const SHADOW_SLOPE = Math.hypot(LIGHT_DIRECTION.x, LIGHT_DIRECTION.z) / LIGHT_DIRECTION.y;

/**
 * A floor under the volume that catches its shadows. Lift lowers the floor rather than
 * raising the volume, so the camera keeps framing the volume. Off removes the mesh.
 */
export class VolumeGround {
  private readonly scene: Scene;
  private mesh: Mesh<PlaneGeometry, RawShaderMaterial> | null = null;
  private shadows = false;
  private planeY = 0;

  constructor(scene: Scene) {
    this.scene = scene;
  }

  /** The floor height while it is shown, so the shadow map's depth can reach it. */
  get receiverPlaneY() {
    return this.mesh?.visible ? this.planeY : undefined;
  }

  sync(
    settings: VolumeEngineSettings,
    volumeHalfHeight: number,
    boundingRadius: number,
    shadows: boolean,
  ) {
    if (!settings.groundEnabled) {
      this.dispose();
      return;
    }

    if (!this.mesh) {
      this.mesh = createGroundMesh(shadows);
      this.scene.add(this.mesh);
    } else if (shadows !== this.shadows) {
      this.mesh.material.vertexShader = createVolumeGroundVertexShader(shadows);
      this.mesh.material.fragmentShader = createVolumeGroundFragmentShader(shadows);
      this.mesh.material.needsUpdate = true;
    }

    this.shadows = shadows;
    // The diagnostic Seed Designer view has no ground.
    this.mesh.visible = !settings.seedDesignerPreviewActive;
    this.planeY = -volumeHalfHeight * (1 + 2 * settings.groundLift);
    // Keep the lit floor wide enough to hold the shadow, which travels further as it drops.
    const fadeStart = boundingRadius * 1.5 + SHADOW_SLOPE * -this.planeY;
    const fadeEnd = fadeStart + boundingRadius * 2.5;
    const uniforms = this.mesh.material.uniforms;
    this.mesh.position.set(0, this.planeY, 0);
    this.mesh.scale.set(fadeEnd, 1, fadeEnd);
    uniforms.groundFade.value.set(fadeStart, fadeEnd);
    // Display RGB, like the 2.5D ground, so the fade ends exactly on the clear color.
    uniforms.groundColor.value.set(...hexToRgb(resolveVolumeBackdrop(settings)));
    if (!shadows) {
      uniforms.sceneShadowMap.value = null;
    }
  }

  applyShadowMap(pass: SceneShadowPass) {
    if (!this.mesh) {
      return;
    }

    const uniforms = this.mesh.material.uniforms;
    uniforms.sceneShadowMap.value = pass.texture;
    uniforms.sceneShadowMatrix.value.copy(pass.matrix);
    uniforms.sceneShadowBias.value = pass.depthBias;
    uniforms.sceneShadowNormalBias.value = pass.normalBias;
    uniforms.sceneShadowTexelSize.value.setScalar(1 / pass.mapSize);
  }

  dispose() {
    if (!this.mesh) {
      return;
    }

    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh = null;
  }
}

function createGroundMesh(shadows: boolean) {
  // A unit plane facing up, scaled to the fade radius.
  const geometry = new PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const material = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: createVolumeGroundVertexShader(shadows),
    fragmentShader: createVolumeGroundFragmentShader(shadows),
    // Let cells and bounds resting on the floor win coincident depths.
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    uniforms: {
      groundColor: { value: new Vector3() },
      groundFade: { value: new Vector2(1, 2) },
      lightDirection: { value: LIGHT_DIRECTION },
      sceneShadowBias: { value: 0 },
      sceneShadowMap: { value: null },
      sceneShadowMatrix: { value: new Matrix4() },
      sceneShadowNormalBias: { value: 0 },
      sceneShadowsEnabled: { value: true },
      sceneShadowTexelSize: { value: new Vector2(1, 1) },
    },
  });

  return new Mesh(geometry, material);
}
