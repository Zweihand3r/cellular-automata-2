import {
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  type Texture,
  type WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { DisplayMode } from '../../../constants/displayModes';
import {
  MAX_PLANET_DISTANCE,
  MIN_PLANET_DISTANCE,
} from '../../../constants/defaults';
import type { PlanetViewSettings } from '../engineTypes';

export class PlanetPresenter {
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(38, 1, 0.1, 10);
  private readonly controls: OrbitControls;
  private readonly material = new MeshBasicMaterial();
  private readonly mesh: Mesh<SphereGeometry, MeshBasicMaterial>;
  private planetViewSettings: PlanetViewSettings;
  private displayMode: DisplayMode;
  private lastRenderTime = performance.now();
  private rotationY = -0.35;

  constructor(
    canvas: HTMLCanvasElement,
    planetViewSettings: PlanetViewSettings,
    displayMode: DisplayMode,
  ) {
    this.planetViewSettings = planetViewSettings;
    this.displayMode = displayMode;
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.minDistance = MIN_PLANET_DISTANCE;
    this.controls.maxDistance = MAX_PLANET_DISTANCE;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.75;
    this.syncControlsEnabled();

    this.camera.position.set(0, 0, planetViewSettings.distance);
    this.mesh = new Mesh(new SphereGeometry(1, 96, 48), this.material);
    this.applyRotation();
    this.scene.add(this.mesh);
  }

  setSize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  render(renderer: WebGLRenderer, texture: Texture) {
    const now = performance.now();
    const deltaSeconds = Math.min(0.25, (now - this.lastRenderTime) / 1000);
    this.lastRenderTime = now;

    this.material.map = texture;
    this.material.needsUpdate = true;
    this.rotationY += (this.planetViewSettings.spinRpm * Math.PI * 2 * deltaSeconds) / 60;
    this.applyRotation();
    this.controls.update();
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(this.scene, this.camera);
  }

  setDisplayMode(displayMode: DisplayMode) {
    this.displayMode = displayMode;
    this.syncControlsEnabled();
  }

  setPlanetViewSettings(planetViewSettings: PlanetViewSettings) {
    const distanceChanged = planetViewSettings.distance !== this.planetViewSettings.distance;

    this.planetViewSettings = planetViewSettings;

    if (distanceChanged) {
      this.camera.position.z = planetViewSettings.distance;
    }

    this.applyRotation();
    this.syncControlsEnabled();
  }

  dispose() {
    this.controls.dispose();
    this.mesh.geometry.dispose();
    this.material.dispose();
  }

  private applyRotation() {
    this.mesh.rotation.x = MathUtils.degToRad(this.planetViewSettings.tilt);
    this.mesh.rotation.y = this.rotationY;
  }

  private syncControlsEnabled() {
    this.controls.enabled =
      this.displayMode === 'planet' && this.planetViewSettings.projection === 'sphere';
  }
}
