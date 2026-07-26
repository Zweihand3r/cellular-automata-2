import {
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { VolumeVoxelPresenter } from './core/VolumeVoxelPresenter';
import type {
  VolumeAutomataEngineOptions,
  VolumePreviewSettings,
} from './volumeEngineTypes';

export class VolumeAutomataEngine {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(42, 1, 0.01, 100);
  private readonly controls: OrbitControls;
  private readonly voxelPresenter: VolumeVoxelPresenter;

  constructor({
    canvas,
    ...previewSettings
  }: VolumeAutomataEngineOptions) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(previewSettings.backgroundColor, 1);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 8;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.75;
    this.controls.autoRotateSpeed = 0.5;
    this.voxelPresenter = new VolumeVoxelPresenter(this.scene);

    this.resetCamera();
    this.setPreviewSettings(previewSettings);
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) {
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  setPreviewSettings(settings: VolumePreviewSettings) {
    this.renderer.setClearColor(settings.backgroundColor, 1);
    this.controls.autoRotate = settings.autoRotate;
    this.voxelPresenter.setPreviewSettings(settings);
    this.render();
  }

  resetCamera() {
    this.camera.position.set(3.1, 2.35, 3.1);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
    this.render();
  }

  render() {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.voxelPresenter.dispose();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
