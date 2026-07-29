import {
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { LineageMutation } from '../../lineageEncoding';
import { VolumeSimulation } from './core/VolumeSimulation';
import { VolumeVoxelPresenter } from './core/VolumeVoxelPresenter';
import type {
  VolumeAutomataEngineOptions,
  VolumeEngineSettings,
} from './volumeEngineTypes';

export class VolumeAutomataEngine {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(42, 1, 0.01, 100);
  private readonly controls: OrbitControls;
  private readonly voxelPresenter: VolumeVoxelPresenter;
  private simulation: VolumeSimulation;
  private settings: VolumeEngineSettings;
  private stateInitialized = false;

  constructor({
    canvas,
    ...settings
  }: VolumeAutomataEngineOptions) {
    this.settings = settings;
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(settings.backgroundColor, 1);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.enablePan = true;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 8;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.75;
    this.controls.autoRotateSpeed = 0.5;
    this.voxelPresenter = new VolumeVoxelPresenter(this.scene);
    this.simulation = new VolumeSimulation(this.renderer, settings);
    this.voxelPresenter.setVolume(
      this.simulation.layout,
      this.simulation.stateTexture,
      settings,
    );

    this.resetCamera();
    this.setSettings(settings);
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) {
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    if (!this.stateInitialized) {
      this.simulation.applySeed(this.settings);
      this.voxelPresenter.setStateTexture(this.simulation.stateTexture);
      this.stateInitialized = true;
    }

    this.render();
  }

  setSettings(settings: VolumeEngineSettings) {
    const dimensionsChanged = !dimensionsMatch(
      this.settings.gridDimensions,
      settings.gridDimensions,
    );
    const worldShapeChanged =
      this.settings.worldShape !== settings.worldShape;
    this.settings = settings;
    this.renderer.setClearColor(settings.backgroundColor, 1);
    this.controls.autoRotate = settings.autoRotate;

    if (dimensionsChanged) {
      this.simulation.dispose();
      this.simulation = new VolumeSimulation(this.renderer, settings);
      this.voxelPresenter.setVolume(
        this.simulation.layout,
        this.simulation.stateTexture,
        settings,
      );
      this.simulation.applySeed(settings);
      this.voxelPresenter.setStateTexture(this.simulation.stateTexture);
      this.stateInitialized = true;
    } else {
      this.simulation.setSettings(settings);

      if (worldShapeChanged) {
        this.simulation.applyWorldShapeMask();
      }

      this.voxelPresenter.setVolume(
        this.simulation.layout,
        this.simulation.stateTexture,
        settings,
      );
    }

    this.render();
  }

  step() {
    this.simulation.step();
    this.voxelPresenter.setStateTexture(this.simulation.stateTexture);
  }

  clear() {
    this.simulation.clear();
    this.voxelPresenter.setStateTexture(this.simulation.stateTexture);
    this.render();
  }

  applyLineageMutation(mutation: LineageMutation) {
    this.simulation.applyLineageMutation(mutation);
    this.voxelPresenter.setStateTexture(this.simulation.stateTexture);
    this.render();
  }

  applySeed(settings: VolumeEngineSettings) {
    this.settings = settings;
    this.simulation.setSettings(settings);
    this.simulation.applySeed(settings);
    this.voxelPresenter.setStateTexture(this.simulation.stateTexture);
    this.render();
  }

  resetCamera() {
    const dampingEnabled = this.controls.enableDamping;

    this.controls.enableDamping = false;
    this.controls.update();
    this.camera.position.set(3.1, 2.35, 3.1);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
    this.controls.enableDamping = dampingEnabled;
    this.render();
  }

  render() {
    this.controls.update();
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.simulation.dispose();
    this.voxelPresenter.dispose();
    this.controls.dispose();
    this.renderer.dispose();
  }
}

function dimensionsMatch(
  left: VolumeEngineSettings['gridDimensions'],
  right: VolumeEngineSettings['gridDimensions'],
) {
  return (
    left.width === right.width &&
    left.height === right.height &&
    left.depth === right.depth
  );
}
