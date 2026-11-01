import {
  MathUtils,
  OrthographicCamera,
  PerspectiveCamera,
  Vector2,
  Vector3,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { DisplayMode } from '../../../constants/displayModes';
import type { SceneForm } from '../../../constants/scene';
import {
  DEFAULT_CAMERA_PROJECTION,
  type CameraNavigationSettings,
  type CameraProjection,
} from '../../../constants/camera';
import { FlyCameraController } from '../../camera/FlyCameraController';
import { clearOrbitCameraMotion } from '../../camera/orbitCameraMotion';

export class SceneCameraController {
  private readonly orthographic = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10000);
  private readonly perspective = new PerspectiveCamera(45, 1, 0.1, 10000);
  private activeCamera: OrthographicCamera | PerspectiveCamera = this.perspective;
  private projection = DEFAULT_CAMERA_PROJECTION;
  private normalProjection = DEFAULT_CAMERA_PROJECTION;
  private readonly controls: OrbitControls;
  private readonly fly: FlyCameraController;
  private readonly grid = new Vector2();
  private readonly direction = new Vector3();
  private aspect = 1;
  private maximumHeight = 0;
  private platformPadding = 0;
  private platformThickness = 0;
  private normalDistance = 1;
  private navigationMode: CameraNavigationSettings['mode'] = 'orbit';
  private displayMode: DisplayMode;
  private navigation: CameraNavigationSettings;
  private readonly form: SceneForm;
  private changed = true;
  private readonly handleChange = () => {
    this.changed = true;
  };

  constructor(
    canvas: HTMLCanvasElement,
    displayMode: DisplayMode,
    navigation: CameraNavigationSettings,
    form: SceneForm = 'plane',
  ) {
    this.displayMode = displayMode;
    this.navigation = navigation;
    this.form = form;
    if (form === 'planet') this.perspective.fov = 38;
    this.controls = new OrbitControls(this.activeCamera, canvas);
    this.controls.enabled = false;
    this.controls.enableDamping = true;
    this.controls.minZoom = 0.25;
    this.controls.maxZoom = 40;
    this.controls.minPolarAngle = 0.02;
    this.controls.maxPolarAngle = Math.PI - 0.02;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.75;
    this.controls.addEventListener('change', this.handleChange);
    this.fly = new FlyCameraController(this.perspective, canvas, navigation);
  }

  get camera() {
    return this.activeCamera;
  }

  setDisplayMode(mode: DisplayMode) {
    if (mode !== this.displayMode) {
      clearOrbitCameraMotion(this.controls);
      this.fly.resetMotion();
    }
    this.displayMode = mode;
    this.syncNavigation();
  }

  setNavigation(settings: CameraNavigationSettings) {
    this.navigation = settings;
    this.syncNavigation();
  }

  setSize(width: number, height: number) {
    const previousSpan = this.orthographic.top - this.orthographic.bottom;
    this.aspect = width / Math.max(height, 1);
    this.updateFrustum();
    if (
      this.grid.x > 0
      && this.navigationMode === 'orbit'
      && this.activeCamera instanceof PerspectiveCamera
    ) {
      const span = this.orthographic.top - this.orthographic.bottom;
      this.activeCamera.position
        .sub(this.controls.target)
        .multiplyScalar(span / previousSpan)
        .add(this.controls.target);
    }
    this.changed = true;
  }

  setScene(
    width: number,
    height: number,
    maximumHeight: number,
    projection: CameraProjection,
    platformPadding = 0,
    platformThickness = 0,
  ) {
    const gridChanged = this.grid.x !== width || this.grid.y !== height;
    const boundsChanged = this.maximumHeight !== maximumHeight
      || this.platformPadding !== platformPadding || this.platformThickness !== platformThickness;
    this.maximumHeight = maximumHeight;
    this.platformPadding = platformPadding;
    this.platformThickness = platformThickness;
    this.normalProjection = projection;
    if (gridChanged) {
      this.grid.set(width, height);
      this.reset();
    } else if (boundsChanged) {
      if (this.form === 'planet') this.updateFrustum();
      else this.updateClippingPlanes();
    }
    this.syncNavigation();
  }

  update(deltaSeconds: number) {
    if (this.displayMode !== 'spatial') return false;
    if (this.navigationMode === 'fly') {
      if (this.fly.update(deltaSeconds)) {
        this.changed = true;
        this.updateClippingPlanes();
      }
    } else {
      this.controls.update(deltaSeconds);
    }
    return this.changed;
  }

  markPresented() {
    this.changed = false;
  }

  reset() {
    this.fly.resetMotion();
    clearOrbitCameraMotion(this.controls);
    this.controls.target.set(0, this.form === 'planet' ? 0 : this.maximumHeight * 0.25, 0);
    const distance = this.updateFrustum();
    this.activeCamera.position.copy(this.controls.target).add(
      (this.form === 'planet'
        ? this.direction.set(0, 0, 1)
        : this.direction.set(0.85, 1.1, 1.1).normalize()).multiplyScalar(distance),
    );
    this.activeCamera.zoom = 1;
    this.activeCamera.lookAt(this.controls.target);
    this.activeCamera.updateProjectionMatrix();
    this.normalDistance = distance;
    this.changed = true;
  }

  dispose() {
    this.fly.dispose();
    this.controls.removeEventListener('change', this.handleChange);
    this.controls.dispose();
  }

  private syncNavigation() {
    const enteringFly = this.navigation.mode === 'fly' && this.navigationMode !== 'fly';
    if (this.navigation.mode !== this.navigationMode) {
      clearOrbitCameraMotion(this.controls);
      if (this.navigation.mode !== 'fly') {
        this.fly.setEnabled(false);
        const distance = MathUtils.clamp(
          this.normalDistance,
          this.controls.minDistance,
          this.controls.maxDistance,
        );
        this.controls.target.copy(this.activeCamera.position).addScaledVector(
          this.activeCamera.getWorldDirection(this.direction),
          distance,
        );
      }
      this.navigationMode = this.navigation.mode;
      this.changed = true;
    }
    if (this.grid.x > 0) {
      this.setProjection(this.navigationMode === 'fly' ? 'perspective' : this.normalProjection);
    }
    if (enteringFly) this.normalDistance = this.controls.getDistance();
    // Volume occupies two world units; scale scene movement to the same relative span.
    const movementScale = Math.max(this.grid.x, this.grid.y, 1) / 2;
    this.fly.setSettings({
      ...this.navigation,
      speed: this.navigation.speed * movementScale,
    });
    this.controls.enabled = this.displayMode === 'spatial' && this.navigationMode === 'orbit';
    this.fly.setEnabled(this.displayMode === 'spatial' && this.navigationMode === 'fly');
  }

  private updateFrustum() {
    const span = this.form === 'planet' ? 2.35 * (1 + this.maximumHeight) : Math.max(
      this.grid.x + this.platformPadding * 2,
      this.grid.y + this.platformPadding * 2,
      1,
    ) * 1.55 + (this.maximumHeight + this.platformThickness) * 2;
    const verticalSpan = span / Math.min(this.aspect, 1);
    this.orthographic.left = -verticalSpan * this.aspect * 0.5;
    this.orthographic.right = verticalSpan * this.aspect * 0.5;
    this.orthographic.top = verticalSpan * 0.5;
    this.orthographic.bottom = -verticalSpan * 0.5;
    this.perspective.aspect = this.aspect;
    const distance = verticalSpan / (2 * Math.tan(MathUtils.degToRad(this.perspective.fov) * 0.5));
    this.controls.minDistance = this.form === 'planet' ? 1.05 * (1 + this.maximumHeight) : Math.max(0.25, distance / 40);
    this.controls.maxDistance = distance * 4;
    this.updateClippingPlanes();
    return distance;
  }

  private updateClippingPlanes() {
    const worldSpan = Math.max(
      this.grid.x + this.platformPadding * 2,
      this.grid.y + this.platformPadding * 2,
      (this.maximumHeight + this.platformThickness) * 2,
      1,
    );
    const far = Math.max(
      worldSpan * 10,
      this.controls.maxDistance + worldSpan * 2,
      this.activeCamera.position.length() + worldSpan * 2,
    );
    for (const camera of [this.orthographic, this.perspective]) {
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  }

  private setProjection(projection: CameraProjection) {
    if (projection === this.projection) return;
    clearOrbitCameraMotion(this.controls);
    const previous = this.activeCamera;
    const target = this.controls.target;
    const visibleHeight = previous instanceof OrthographicCamera
      ? (previous.top - previous.bottom) / previous.zoom
      : 2 * previous.position.distanceTo(target) * Math.tan(MathUtils.degToRad(previous.fov) * 0.5) / previous.zoom;
    this.activeCamera = projection === 'perspective' ? this.perspective : this.orthographic;
    this.projection = projection;
    this.activeCamera.position.copy(previous.position);
    this.activeCamera.quaternion.copy(previous.quaternion);
    this.controls.object = this.activeCamera;
    // Match the vertical span at the orbit target, retaining the current framing limits.
    if (this.activeCamera instanceof OrthographicCamera) {
      this.activeCamera.zoom = (this.activeCamera.top - this.activeCamera.bottom) / visibleHeight;
    } else {
      this.activeCamera.zoom = 1;
      const distance = visibleHeight / (2 * Math.tan(MathUtils.degToRad(this.activeCamera.fov) * 0.5));
      this.direction.copy(previous.position).sub(target).normalize();
      this.activeCamera.position.copy(target).addScaledVector(this.direction, distance);
    }
    this.activeCamera.updateProjectionMatrix();
    this.changed = true;
  }
}
