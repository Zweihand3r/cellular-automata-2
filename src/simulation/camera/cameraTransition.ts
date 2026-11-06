import {
  MathUtils,
  Spherical,
  Vector3,
  type OrthographicCamera,
  type PerspectiveCamera,
} from 'three';
import { CAMERA_TRANSITION_SECONDS } from '../../constants/camera';

type TransitionCamera = OrthographicCamera | PerspectiveCamera;

/** Where a transition begins: the camera's position, orbit target and zoom. */
export type CameraTransitionStart = {
  position: Vector3;
  target: Vector3;
  zoom: number;
};

const MIN_ANGLE_RADIANS = 1e-4;

export function captureCameraTransitionStart(
  camera: TransitionCamera,
  target: Vector3,
): CameraTransitionStart {
  return {
    position: camera.position.clone(),
    target: target.clone(),
    zoom: camera.zoom,
  };
}

export function prefersReducedCameraMotion() {
  return typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

/**
 * Eases an orbit camera from a captured start pose to the pose it holds when
 * `start` is called. The target moves in a straight line while the camera
 * orbits it the way OrbitControls does: azimuth around world up and polar
 * angle from it ease separately, and distance and zoom ease geometrically.
 *
 * Easing azimuth separately keeps the on-screen rotation continuous near the
 * pole. Overhead's orientation comes from its azimuth, so a great-circle swing
 * would reach the pole at the wrong azimuth and snap its rotation in one frame.
 */
export class CameraTransition {
  private camera?: TransitionCamera;
  private target?: Vector3;
  private elapsed = 0;
  private fromPolar = 0;
  private polarChange = 0;
  private fromAzimuth = 0;
  private azimuthChange = 0;
  private fromDistance = 1;
  private toDistance = 1;
  private fromZoom = 1;
  private toZoom = 1;
  private readonly fromTarget = new Vector3();
  private readonly toTarget = new Vector3();
  private readonly toPosition = new Vector3();
  private readonly offset = new Vector3();
  private readonly spherical = new Spherical();

  get active() {
    return this.camera !== undefined;
  }

  /**
   * Treats the camera's current pose and `target` as the destination, moves
   * them back to `from`, and starts easing. Returns false when there is no
   * visible change, leaving the camera at its destination.
   */
  start(camera: TransitionCamera, target: Vector3, from: CameraTransitionStart) {
    this.camera = undefined;
    this.toTarget.copy(target);
    this.toPosition.copy(camera.position);
    this.fromTarget.copy(from.target);
    this.fromZoom = from.zoom;
    this.toZoom = camera.zoom;

    this.spherical.setFromVector3(this.offset.copy(from.position).sub(from.target));
    this.fromDistance = this.spherical.radius;
    this.fromPolar = this.spherical.phi;
    this.fromAzimuth = this.spherical.theta;
    this.spherical.setFromVector3(this.offset.copy(camera.position).sub(target));
    this.toDistance = this.spherical.radius;
    this.polarChange = this.spherical.phi - this.fromPolar;
    this.azimuthChange = shortestAngle(this.spherical.theta - this.fromAzimuth);
    if (this.fromDistance <= 0 || this.toDistance <= 0) return false;

    const unchanged = Math.abs(this.polarChange) < MIN_ANGLE_RADIANS
      && Math.abs(this.azimuthChange) < MIN_ANGLE_RADIANS
      && this.fromTarget.distanceToSquared(this.toTarget) < 1e-10
      && Math.abs(this.fromDistance - this.toDistance) < 1e-6
      && Math.abs(this.fromZoom - this.toZoom) < 1e-6;
    if (unchanged) return false;

    this.camera = camera;
    this.target = target;
    this.elapsed = 0;
    this.apply(0);
    return true;
  }

  /** Advances the transition. Returns true while it moved the camera this frame. */
  update(deltaSeconds: number) {
    if (!this.camera) return false;
    this.elapsed += Math.max(0, deltaSeconds);
    const progress = Math.min(1, this.elapsed / CAMERA_TRANSITION_SECONDS);
    this.apply(easeInOutCubic(progress));
    if (progress >= 1) this.camera = undefined;
    return true;
  }

  /** Jumps to the destination, e.g. before bounds or projection changes. */
  finish() {
    if (!this.camera) return;
    this.apply(1);
    this.camera = undefined;
  }

  /** Stops where the camera is now, e.g. when the user takes over. */
  cancel() {
    this.camera = undefined;
  }

  private apply(amount: number) {
    const camera = this.camera;
    const target = this.target;
    if (!camera || !target) return;
    if (amount >= 1) {
      // Land exactly on the framed destination rather than its interpolated estimate.
      target.copy(this.toTarget);
      camera.position.copy(this.toPosition);
      camera.zoom = this.toZoom;
    } else {
      target.lerpVectors(this.fromTarget, this.toTarget, amount);
      const distance = this.fromDistance * (this.toDistance / this.fromDistance) ** amount;
      this.offset.setFromSphericalCoords(
        distance,
        this.fromPolar + this.polarChange * amount,
        this.fromAzimuth + this.azimuthChange * amount,
      );
      camera.position.copy(target).add(this.offset);
      camera.zoom = this.fromZoom * (this.toZoom / this.fromZoom) ** amount;
    }
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }
}

/** Wraps an angle difference into (-π, π] so azimuth turns the short way. */
function shortestAngle(radians: number) {
  return MathUtils.euclideanModulo(radians + Math.PI, Math.PI * 2) - Math.PI;
}

function easeInOutCubic(value: number) {
  return value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2;
}
