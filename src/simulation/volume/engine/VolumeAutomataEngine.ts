import {
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { LineageMutation } from '../../lineageEncoding';
import type { ImageExportSettings } from '../../../constants/imageExport';
import { captureCanvasImage } from '../../export/canvasImage';
import { VolumeSimulation } from './core/VolumeSimulation';
import { VolumeSeedPreviewTexture } from './core/VolumeSeedPreviewTexture';
import { VolumeVoxelPresenter } from './core/VolumeVoxelPresenter';
import { resolveVolumeBackdrop } from './core/volumeBackdrop';
import {
  CameraTransition,
  captureCameraTransitionStart,
  prefersReducedCameraMotion,
} from '../../camera/cameraTransition';
import { FlyCameraController } from '../../camera/FlyCameraController';
import { clearOrbitCameraMotion } from '../../camera/orbitCameraMotion';
import { DEFAULT_VOLUME_CAMERA_POSITION } from '../../../constants/camera';
import type {
  VolumeAutomataEngineOptions,
  VolumeEngineSettings,
} from './volumeEngineTypes';

const MIN_CAMERA_FAR = 100;

export class VolumeAutomataEngine {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(42, 1, 0.01, MIN_CAMERA_FAR);
  private readonly controls: OrbitControls;
  private readonly flyCameraController: FlyCameraController;
  private readonly cameraTransition = new CameraTransition();
  // Any drag, pan or zoom takes over from an eased Reset where it is.
  private readonly handleCameraInteractionStart = () => {
    this.cameraTransition.cancel();
  };
  private normalCameraDistance = 3;
  private readonly cameraDirection = new Vector3();
  private readonly voxelPresenter: VolumeVoxelPresenter;
  private simulation: VolumeSimulation;
  private settings: VolumeEngineSettings;
  private seedPreview: VolumeSeedPreviewTexture | null = null;
  private seedPreviewKey = '';
  private stateInitialized = false;
  private recordingPresentation = false;
  // Steps leave a frame to draw; every other change renders when it is made.
  private framePending = false;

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
    this.syncBackgroundColor(settings);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.enablePan = true;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 8;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.75;
    this.controls.autoRotateSpeed = 0.5;
    this.controls.addEventListener('start', this.handleCameraInteractionStart);
    this.flyCameraController = new FlyCameraController(
      this.camera,
      canvas,
      getFlyCameraSettings(settings),
    );
    this.voxelPresenter = new VolumeVoxelPresenter(this.scene);
    this.simulation = new VolumeSimulation(this.renderer, settings);
    this.voxelPresenter.setVolume(
      this.simulation.layout,
      this.simulation.stateTexture,
      settings,
    );

    this.resetCamera(false);
    this.controls.enabled = settings.cameraMode === 'orbit';
    this.flyCameraController.setEnabled(settings.cameraMode === 'fly');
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
      this.syncPresentedState();
      this.stateInitialized = true;
    }

    this.render();
  }

  setSettings(settings: VolumeEngineSettings) {
    const cameraModeChanged = this.settings.cameraMode !== settings.cameraMode;
    const dimensionsChanged = !dimensionsMatch(
      this.settings.gridDimensions,
      settings.gridDimensions,
    );
    const worldShapeChanged =
      this.settings.worldShape !== settings.worldShape;
    this.settings = settings;
    this.syncBackgroundColor(this.presentationSettings);
    this.flyCameraController.setSettings(getFlyCameraSettings(settings));
    this.controls.autoRotate =
      settings.cameraMode === 'orbit' && settings.autoRotate;

    if (cameraModeChanged) {
      this.setCameraMode(settings.cameraMode);
    }

    if (dimensionsChanged) {
      this.simulation.dispose();
      this.simulation = new VolumeSimulation(this.renderer, settings);
      this.voxelPresenter.setVolume(
        this.simulation.layout,
        this.simulation.stateTexture,
        this.presentationSettings,
      );
      this.simulation.applySeed(settings);
      this.stateInitialized = true;
    } else {
      this.simulation.setSettings(settings);

      if (worldShapeChanged) {
        this.simulation.applyWorldShapeMask();
      }

      this.voxelPresenter.setVolume(
        this.simulation.layout,
        this.simulation.stateTexture,
        this.presentationSettings,
      );
    }

    this.syncPresentedState();
    this.render();
  }

  step() {
    this.simulation.step();
    this.syncPresentedState();
    this.framePending = true;
  }

  clear() {
    this.simulation.clear();
    this.syncPresentedState();
    this.render();
  }

  applyLineageMutation(mutation: LineageMutation) {
    this.simulation.applyLineageMutation(mutation);
    this.syncPresentedState();
    this.render();
  }

  applySeed(settings: VolumeEngineSettings) {
    this.settings = settings;
    this.simulation.setSettings(settings);
    this.simulation.applySeed(settings);
    this.syncPresentedState();
    this.render();
  }

  /** Restores the default view, easing there in Normal navigation. */
  resetCamera(animate = true) {
    this.cameraTransition.cancel();
    const from = animate
      && this.settings.cameraMode === 'orbit'
      && !prefersReducedCameraMotion()
      ? captureCameraTransitionStart(this.camera, this.controls.target)
      : undefined;
    this.flyCameraController.resetMotion();
    clearOrbitCameraMotion(this.controls);
    this.camera.position.set(...DEFAULT_VOLUME_CAMERA_POSITION);
    this.controls.target.set(0, 0, 0);
    this.camera.zoom = 1;
    this.camera.lookAt(this.controls.target);
    this.normalCameraDistance = this.controls.getDistance();
    if (from) this.cameraTransition.start(this.camera, this.controls.target, from);
    this.updateCameraClipping();
    this.render();
  }

  render() {
    this.camera.getWorldDirection(this.cameraDirection);
    this.voxelPresenter.setCameraDirection(this.cameraDirection);
    this.voxelPresenter.renderShadows(this.renderer);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
    this.framePending = false;
  }

  /**
   * Advances navigation once per animation frame and draws only when cells or
   * the camera changed: an idle frame would redraw every voxel instance.
   */
  renderAnimationFrame(deltaSeconds: number) {
    const cameraChanged = this.updateCamera(deltaSeconds);

    if (cameraChanged || this.framePending) {
      this.render();
    }
  }

  private updateCamera(deltaSeconds: number) {
    let changed: boolean;

    if (this.cameraTransition.active) {
      // OrbitControls (and Auto orbit) stays idle while the eased Reset owns the camera.
      changed = this.cameraTransition.update(deltaSeconds);
      if (!this.cameraTransition.active) clearOrbitCameraMotion(this.controls);
    } else if (this.settings.cameraMode === 'fly') {
      changed = this.flyCameraController.update(deltaSeconds);
    } else {
      changed = this.controls.update(deltaSeconds);
    }

    return this.updateCameraClipping() || changed;
  }

  private updateCameraClipping() {
    const far = Math.max(MIN_CAMERA_FAR, this.camera.position.length() + 4);

    if (this.camera.far === far) return false;
    this.camera.far = far;
    this.camera.updateProjectionMatrix();
    return true;
  }

  /** Recording captures the shared canvas, so bounds and Designer preview stay hidden until it ends. */
  setRecordingPresentation(active: boolean) {
    this.recordingPresentation = active;
    const presentation = this.presentationSettings;
    this.voxelPresenter.setPresentationSettings(presentation);
    this.syncPresentedState();
    this.syncBackgroundColor(presentation);
    this.render();
  }

  captureImage(settings: ImageExportSettings) {
    if (!this.stateInitialized || this.renderer.getContext().isContextLost()) {
      throw new Error('The canvas is not ready for image export.');
    }

    const exportSettings = withoutEditingOverlays(this.settings);

    try {
      this.voxelPresenter.setPresentationSettings(exportSettings);
      this.voxelPresenter.setStateTexture(this.simulation.stateTexture);
      this.syncBackgroundColor(exportSettings);
      this.render();
      return captureCanvasImage(this.renderer.domElement, settings);
    } finally {
      const presentation = this.presentationSettings;
      this.voxelPresenter.setPresentationSettings(presentation);
      this.voxelPresenter.setStateTexture(this.seedPreview?.texture ?? this.simulation.stateTexture);
      this.syncBackgroundColor(presentation);
      this.render();
    }
  }

  dispose() {
    this.disposeSeedPreview();
    this.simulation.dispose();
    this.voxelPresenter.dispose();
    this.cameraTransition.cancel();
    this.flyCameraController.dispose();
    this.controls.removeEventListener('start', this.handleCameraInteractionStart);
    this.controls.dispose();
    this.renderer.dispose();
  }

  private get presentationSettings(): VolumeEngineSettings {
    return this.recordingPresentation ? withoutEditingOverlays(this.settings) : this.settings;
  }

  private syncPresentedState() {
    const settings = this.presentationSettings;

    if (!settings.seedDesignerPreviewActive) {
      this.disposeSeedPreview();
      this.voxelPresenter.setStateTexture(this.simulation.stateTexture);
      return;
    }

    const previewKey = createSeedPreviewKey(settings);

    if (!this.seedPreview || previewKey !== this.seedPreviewKey) {
      this.disposeSeedPreview();
      this.seedPreview = new VolumeSeedPreviewTexture(settings);
      this.seedPreviewKey = previewKey;
    }

    this.voxelPresenter.setStateTexture(this.seedPreview.texture);
  }

  private setCameraMode(cameraMode: VolumeEngineSettings['cameraMode']) {
    const isFlyCamera = cameraMode === 'fly';
    this.cameraTransition.finish();

    if (isFlyCamera) {
      clearOrbitCameraMotion(this.controls);
      this.normalCameraDistance = this.controls.getDistance();
      this.controls.enabled = false;
      this.flyCameraController.setEnabled(true);
      return;
    }

    this.flyCameraController.setEnabled(false);
    clearOrbitCameraMotion(this.controls);
    this.controls.target
      .copy(this.camera.position)
      .addScaledVector(
        this.camera.getWorldDirection(this.cameraDirection),
        this.normalCameraDistance,
      );
    this.controls.enabled = true;
  }

  private syncBackgroundColor(settings: VolumeEngineSettings) {
    this.renderer.setClearColor(resolveVolumeBackdrop(settings), 1);
  }

  private disposeSeedPreview() {
    this.seedPreview?.dispose();
    this.seedPreview = null;
    this.seedPreviewKey = '';
  }
}

/** Image export and recording present live cells without bounds or the Designer preview. */
function withoutEditingOverlays(settings: VolumeEngineSettings): VolumeEngineSettings {
  return { ...settings, boundsVisible: false, seedDesignerPreviewActive: false };
}

function getFlyCameraSettings(settings: VolumeEngineSettings) {
  return {
    acceleration: settings.flyCameraAcceleration,
    braking: settings.flyCameraBraking,
    speed: settings.flyCameraSpeed,
  };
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

function createSeedPreviewKey(settings: VolumeEngineSettings) {
  return JSON.stringify({
    ageStep: settings.ageGradient.ageStep,
    gridDimensions: settings.gridDimensions,
    seedAgeStampMode: settings.seedAgeStampMode,
    seedInverted: settings.seedInverted,
    seedLineageIds: settings.seedLineageIds,
    seedParameters: settings.seedParameters,
    seedPatternId: settings.seedPatternId,
    seedRegion: settings.seedRegion,
    seedValue: settings.seedValue,
    worldShape: settings.worldShape,
  });
}
