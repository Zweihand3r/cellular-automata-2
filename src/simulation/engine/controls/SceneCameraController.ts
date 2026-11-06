import {
  Box3,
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
  DEFAULT_PLANE_CAMERA_VIEW,
  DEFAULT_PLANET_CAMERA_FILL,
  PLANE_CAMERA_VIEWS,
  type CameraNavigationSettings,
  type CameraProjection,
  type SceneCameraView,
} from '../../../constants/camera';
import {
  cameraViewDirection,
  getBoxCameraFraming,
  type PlaneCameraFrame,
} from '../../camera/cameraFraming';
import {
  CameraTransition,
  captureCameraTransitionStart,
  prefersReducedCameraMotion,
  type CameraTransitionStart,
} from '../../camera/cameraTransition';
import { FlyCameraController } from '../../camera/FlyCameraController';
import { clearOrbitCameraMotion } from '../../camera/orbitCameraMotion';
import type { SceneCameraPose } from '../../camera/sceneCameraPose';

export class SceneCameraController {
  private readonly orthographic = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10000);
  private readonly perspective = new PerspectiveCamera(45, 1, 0.1, 10000);
  private activeCamera: OrthographicCamera | PerspectiveCamera = this.perspective;
  private projection = DEFAULT_CAMERA_PROJECTION;
  private normalProjection = DEFAULT_CAMERA_PROJECTION;
  private readonly controls: OrbitControls;
  private readonly fly: FlyCameraController;
  private readonly transition = new CameraTransition();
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
  private presented = false;
  private overheadFrame?: PlaneCameraFrame;
  private initialPose?: SceneCameraPose;
  private readonly handleChange = () => {
    this.changed = true;
  };
  // Any drag, pan or zoom takes over from an eased preset move where it is.
  private readonly handleInteractionStart = () => {
    this.transition.cancel();
  };

  constructor(
    canvas: HTMLCanvasElement,
    displayMode: DisplayMode,
    navigation: CameraNavigationSettings,
    form: SceneForm = 'plane',
    initialPose?: SceneCameraPose,
  ) {
    this.displayMode = displayMode;
    this.navigation = navigation;
    this.form = form;
    this.initialPose = initialPose;
    if (form === 'planet') this.perspective.fov = 38;
    this.controls = new OrbitControls(this.activeCamera, canvas);
    this.controls.enabled = false;
    this.controls.enableDamping = true;
    this.controls.minZoom = 0.25;
    this.controls.maxZoom = 40;
    this.controls.minPolarAngle = 0;
    this.controls.maxPolarAngle = Math.PI - 0.02;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.75;
    this.controls.addEventListener('change', this.handleChange);
    this.controls.addEventListener('start', this.handleInteractionStart);
    this.fly = new FlyCameraController(this.perspective, canvas, navigation);
  }

  get camera() {
    return this.activeCamera;
  }

  setDisplayMode(mode: DisplayMode) {
    if (mode !== this.displayMode) {
      this.transition.finish();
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
    if (width <= 0 || height <= 0) return;
    this.transition.finish();
    this.aspect = width / Math.max(height, 1);
    this.updateFrustum();
    if (!this.presented && this.grid.x > 0) this.reset();
    this.changed = true;
  }

  setScene(
    width: number,
    height: number,
    maximumHeight: number,
    projection: CameraProjection,
    platformPadding = 0,
    platformThickness = 0,
    overheadFrame?: PlaneCameraFrame,
  ) {
    const initialized = this.grid.x > 0 && this.grid.y > 0;
    const gridChanged = this.grid.x !== width || this.grid.y !== height;
    const boundsChanged = this.maximumHeight !== maximumHeight
      || this.platformPadding !== platformPadding || this.platformThickness !== platformThickness;
    if (gridChanged || boundsChanged) this.transition.finish();
    this.maximumHeight = maximumHeight;
    this.platformPadding = platformPadding;
    this.platformThickness = platformThickness;
    this.normalProjection = projection;
    this.overheadFrame = overheadFrame;
    this.grid.set(width, height);
    if (!initialized && this.initialPose) {
      this.updateFrustum();
      this.restorePose(this.initialPose);
      this.initialPose = undefined;
    } else if (gridChanged || boundsChanged) {
      if (!this.presented) this.reset();
      else this.updateFrustum();
    }
    this.syncNavigation();
  }

  update(deltaSeconds: number) {
    if (this.displayMode !== 'spatial') return false;
    if (this.transition.active) {
      // OrbitControls stays idle while the eased move owns the camera.
      this.transition.update(deltaSeconds);
      if (!this.transition.active) clearOrbitCameraMotion(this.controls);
      this.updateClippingPlanes();
      this.changed = true;
    } else if (this.navigationMode === 'fly') {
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
    this.presented = true;
    this.changed = false;
  }

  capturePose(): SceneCameraPose | undefined {
    if (!this.presented) return undefined;
    this.transition.finish();
    return {
      position: this.activeCamera.position.clone(),
      quaternion: this.activeCamera.quaternion.clone(),
      target: this.controls.target.clone(),
      projection: this.projection,
      navigationMode: this.navigationMode,
      zoom: this.activeCamera.zoom,
      visibleHeight: (this.orthographic.top - this.orthographic.bottom) / this.orthographic.zoom,
      normalDistance: this.normalDistance,
    };
  }

  reset(overheadFrame = this.overheadFrame) {
    if (this.grid.x <= 0 || this.grid.y <= 0) return;
    if (this.form === 'plane') {
      this.applyView(DEFAULT_PLANE_CAMERA_VIEW, overheadFrame);
      return;
    }
    const from = this.captureTransitionStart();
    this.fly.resetMotion();
    clearOrbitCameraMotion(this.controls);
    this.updateFrustum();
    this.controls.target.set(0, 0, 0);
    const radius = 1 + this.maximumHeight;
    const verticalSpan = 2 * radius / (DEFAULT_PLANET_CAMERA_FILL * Math.min(this.aspect, 1));
    // Account for the sphere's silhouette rather than fitting its central cross-section.
    const crossSectionDistance = verticalSpan / (2 * Math.tan(MathUtils.degToRad(this.perspective.fov) * 0.5));
    this.setFraming(new Vector3(0, 0, 1), verticalSpan, Math.hypot(crossSectionDistance, radius), from);
  }

  applyView(request: SceneCameraView, overheadFrame = this.overheadFrame) {
    if (request === 'reset') {
      this.reset(overheadFrame);
      return;
    }
    if (this.form !== 'plane' || this.grid.x <= 0 || this.grid.y <= 0) return;
    const planePreset = PLANE_CAMERA_VIEWS.find((preset) => preset.value === request);
    if (!planePreset) return;
    const from = this.captureTransitionStart();
    this.fly.resetMotion();
    clearOrbitCameraMotion(this.controls);
    const direction = cameraViewDirection(planePreset.elevation, planePreset.azimuth);
    this.updateFrustum();
    let verticalSpan: number;
    let distance: number;
    if (request === 'overhead') {
      this.controls.target.set(overheadFrame?.centerX ?? 0, 0, overheadFrame?.centerZ ?? 0);
      verticalSpan = overheadFrame?.visibleHeight ?? Math.max(this.grid.y, this.grid.x / this.aspect);
      distance = Math.max(
        verticalSpan / (2 * Math.tan(MathUtils.degToRad(this.perspective.fov) * 0.5)),
        this.maximumHeight + this.activeCamera.near * 2,
      );
    } else {
      const bounds = new Box3(
        new Vector3(
          -this.grid.x * 0.5 - this.platformPadding,
          -this.platformThickness,
          -this.grid.y * 0.5 - this.platformPadding,
        ),
        new Vector3(
          this.grid.x * 0.5 + this.platformPadding,
          this.maximumHeight,
          this.grid.y * 0.5 + this.platformPadding,
        ),
      );
      bounds.getCenter(this.controls.target);
      const framing = getBoxCameraFraming(bounds, this.controls.target, direction, this.aspect, this.perspective.fov);
      const scale = planePreset.distanceScale;
      verticalSpan = framing.verticalSpan * scale;
      distance = framing.distance * scale;
    }
    this.setFraming(direction, verticalSpan, distance, from);
  }

  /**
   * Start pose for an eased preset or Reset, or undefined to jump: before the
   * first presentation, outside the spatial view, in Fly, or for reduced motion.
   */
  private captureTransitionStart() {
    this.transition.cancel();
    const animate = this.presented
      && this.displayMode === 'spatial'
      && this.navigation.mode === 'orbit'
      && this.navigationMode === 'orbit'
      && !prefersReducedCameraMotion();
    return animate ? captureCameraTransitionStart(this.activeCamera, this.controls.target) : undefined;
  }

  private setFraming(
    direction: Vector3,
    verticalSpan: number,
    distance: number,
    from?: CameraTransitionStart,
  ) {
    const previousCamera = this.activeCamera;
    // Presets define a fresh frame; choose its projection before setting its span.
    this.projection = this.navigation.mode === 'fly' ? 'perspective' : this.normalProjection;
    this.activeCamera = this.projection === 'perspective' ? this.perspective : this.orthographic;
    this.controls.object = this.activeCamera;
    this.activeCamera.position.copy(this.controls.target).addScaledVector(direction, distance);
    this.activeCamera.zoom = this.activeCamera instanceof OrthographicCamera
      ? (this.orthographic.top - this.orthographic.bottom) / verticalSpan : 1;
    this.activeCamera.lookAt(this.controls.target);
    this.controls.maxDistance = Math.max(this.controls.maxDistance, distance * 4);
    this.updateClippingPlanes();
    this.normalDistance = distance;
    this.changed = true;
    // A projection switch changes cameras, so that frame jumps instead.
    if (from && this.activeCamera === previousCamera) {
      this.transition.start(this.activeCamera, this.controls.target, from);
    }
  }

  dispose() {
    this.transition.cancel();
    this.fly.dispose();
    this.controls.removeEventListener('change', this.handleChange);
    this.controls.removeEventListener('start', this.handleInteractionStart);
    this.controls.dispose();
  }

  private syncNavigation() {
    const enteringFly = this.navigation.mode === 'fly' && this.navigationMode !== 'fly';
    if (this.navigation.mode !== this.navigationMode) {
      this.transition.finish();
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
    const visibleHeight = this.presented && this.activeCamera instanceof OrthographicCamera
      ? (this.orthographic.top - this.orthographic.bottom) / this.orthographic.zoom : null;
    const verticalSpan = this.form === 'planet'
      ? 2 * (1 + this.maximumHeight) / (DEFAULT_PLANET_CAMERA_FILL * Math.min(this.aspect, 1))
      : Math.max(this.grid.y, this.grid.x / this.aspect, 1);
    this.orthographic.left = -verticalSpan * this.aspect * 0.5;
    this.orthographic.right = verticalSpan * this.aspect * 0.5;
    this.orthographic.top = verticalSpan * 0.5;
    this.orthographic.bottom = -verticalSpan * 0.5;
    if (visibleHeight !== null) this.orthographic.zoom = verticalSpan / visibleHeight;
    this.perspective.aspect = this.aspect;
    const tangent = Math.tan(MathUtils.degToRad(this.perspective.fov) * 0.5);
    const distance = verticalSpan / (2 * tangent);
    const boundsSpan = this.form === 'planet' ? verticalSpan : Math.max(
      this.grid.x + this.platformPadding * 2,
      this.grid.y + this.platformPadding * 2,
      (this.maximumHeight + this.platformThickness) * 2,
      1,
    ) / Math.min(this.aspect, 1);
    const minDistance = this.form === 'planet'
      ? 1.05 * (1 + this.maximumHeight) : Math.max(0.25, distance / 40);
    const currentDistance = this.controls.getDistance();
    this.controls.minZoom = Math.min(0.25, verticalSpan / boundsSpan * 0.25, this.orthographic.zoom);
    this.controls.maxZoom = Math.max(40, this.orthographic.zoom);
    // Bounds edits must not clamp an existing pose on the next Orbit update.
    this.controls.minDistance = this.presented ? Math.min(minDistance, currentDistance) : minDistance;
    this.controls.maxDistance = Math.max(
      Math.max(distance, boundsSpan / (2 * tangent)) * 4,
      currentDistance,
    );
    this.updateClippingPlanes();
  }

  private restorePose(pose: SceneCameraPose) {
    this.activeCamera = pose.projection === 'perspective' ? this.perspective : this.orthographic;
    this.projection = pose.projection;
    this.navigationMode = pose.navigationMode;
    this.controls.object = this.activeCamera;
    this.controls.target.copy(pose.target);
    this.activeCamera.position.copy(pose.position);
    this.activeCamera.quaternion.copy(pose.quaternion);
    this.activeCamera.zoom = this.activeCamera instanceof OrthographicCamera
      ? (this.orthographic.top - this.orthographic.bottom) / pose.visibleHeight : pose.zoom;
    this.normalDistance = pose.normalDistance;
    this.presented = true;
    this.updateFrustum();
    this.changed = true;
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
    this.transition.finish();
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
