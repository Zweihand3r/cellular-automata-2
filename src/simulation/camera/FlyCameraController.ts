import { Quaternion, Vector3, type PerspectiveCamera } from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import type { FlyCameraSettings } from '../../constants/camera';

const MAX_FRAME_DELTA_SECONDS = 0.05;
const MOVEMENT_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyQ',
  'KeyE',
]);

export class FlyCameraController {
  private readonly controls: PointerLockControls;
  private readonly pressedKeys = new Set<string>();
  private readonly velocity = new Vector3();
  private readonly direction = new Vector3();
  private readonly forward = new Vector3();
  private readonly right = new Vector3();
  private readonly targetVelocity = new Vector3();
  private readonly velocityDelta = new Vector3();
  private readonly previousPosition = new Vector3();
  private readonly previousQuaternion = new Quaternion();
  private readonly camera: PerspectiveCamera;
  private readonly canvas: HTMLCanvasElement;
  private enabled = false;
  private disposed = false;
  private lockPending = false;
  private lockRevision = 0;
  private settings: FlyCameraSettings;

  constructor(
    camera: PerspectiveCamera,
    canvas: HTMLCanvasElement,
    settings: FlyCameraSettings,
  ) {
    this.camera = camera;
    this.canvas = canvas;
    this.settings = settings;
    this.controls = new PointerLockControls(camera, canvas);
    this.controls.enabled = false;
    this.controls.minPolarAngle = 0.02;
    this.controls.maxPolarAngle = Math.PI - 0.02;

    canvas.addEventListener('click', this.handleCanvasClick);
    window.addEventListener('keydown', this.handleKeyDown, true);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.resetMotion);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.controls.addEventListener('unlock', this.resetMotion);
  }

  setEnabled(enabled: boolean) {
    if (this.disposed || this.enabled === enabled) {
      return;
    }

    this.enabled = enabled;
    this.controls.enabled = enabled;

    if (!enabled) {
      this.lockRevision += 1;
      this.resetMotion();
      this.releasePointerLock();
    }
  }

  setSettings(settings: FlyCameraSettings) {
    this.settings = settings;
  }

  update(deltaSeconds: number) {
    if (!this.enabled) return false;
    if (!this.controls.isLocked) return this.consumeCameraChange();

    const delta = Math.min(
      Math.max(deltaSeconds, 0),
      MAX_FRAME_DELTA_SECONDS,
    );
    const { acceleration, braking, speed } = this.settings;

    this.resolveInputDirection();

    if (this.direction.lengthSq() > 0) {
      this.direction.normalize();
      this.targetVelocity.copy(this.direction).multiplyScalar(speed);
      moveVectorToward(
        this.velocity,
        this.targetVelocity,
        speed * acceleration * delta,
        this.velocityDelta,
      );
    } else {
      this.targetVelocity.set(0, 0, 0);
      moveVectorToward(
        this.velocity,
        this.targetVelocity,
        speed * braking * delta,
        this.velocityDelta,
      );
    }

    this.camera.position.addScaledVector(this.velocity, delta);
    return this.consumeCameraChange();
  }

  resetMotion = () => {
    this.pressedKeys.clear();
    this.velocity.set(0, 0, 0);
  };

  dispose() {
    this.setEnabled(false);
    this.disposed = true;
    this.canvas.removeEventListener('click', this.handleCanvasClick);
    window.removeEventListener('keydown', this.handleKeyDown, true);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.resetMotion);
    document.removeEventListener(
      'visibilitychange',
      this.handleVisibilityChange,
    );
    this.controls.removeEventListener('unlock', this.resetMotion);
    this.controls.dispose();
  }

  private resolveInputDirection() {
    const forwardInput = Number(this.pressedKeys.has('KeyW'))
      - Number(this.pressedKeys.has('KeyS'));
    const rightInput = Number(this.pressedKeys.has('KeyD'))
      - Number(this.pressedKeys.has('KeyA'));
    const upInput = Number(this.pressedKeys.has('KeyE'))
      - Number(this.pressedKeys.has('KeyQ'));

    this.controls.getDirection(this.forward);
    this.right.crossVectors(this.forward, this.camera.up).normalize();
    this.direction
      .copy(this.forward)
      .multiplyScalar(forwardInput)
      .addScaledVector(this.right, rightInput)
      .addScaledVector(this.camera.up, upInput);
  }

  private consumeCameraChange() {
    const changed = !this.previousPosition.equals(this.camera.position)
      || !this.previousQuaternion.equals(this.camera.quaternion);
    this.previousPosition.copy(this.camera.position);
    this.previousQuaternion.copy(this.camera.quaternion);
    return changed;
  }

  private releasePointerLock() {
    const ownerDocument = this.canvas.ownerDocument;

    if (ownerDocument.pointerLockElement === this.canvas) {
      ownerDocument.exitPointerLock();
    }
  }

  private handleCanvasClick = async () => {
    if (
      !this.enabled
      || this.disposed
      || this.lockPending
      || this.controls.isLocked
      || typeof this.canvas.requestPointerLock !== 'function'
    ) {
      return;
    }

    const revision = this.lockRevision;
    this.lockPending = true;

    try {
      await this.canvas.requestPointerLock();

      // A grant may arrive after this view was disabled or disposed.
      if (!this.enabled || this.disposed || revision !== this.lockRevision) {
        this.releasePointerLock();
      }
    } catch {
      // Denied requests leave Fly available for the next canvas click.
    } finally {
      this.lockPending = false;
    }
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    if (
      !this.enabled
      || !this.controls.isLocked
      || event.ctrlKey || event.metaKey || event.altKey
      || !MOVEMENT_CODES.has(event.code)
    ) {
      return;
    }

    event.preventDefault();
    this.pressedKeys.add(event.code);
  };

  private handleKeyUp = (event: KeyboardEvent) => {
    if (!MOVEMENT_CODES.has(event.code)) {
      return;
    }

    this.pressedKeys.delete(event.code);
  };

  private handleVisibilityChange = () => {
    if (document.visibilityState !== 'visible') {
      this.resetMotion();
    }
  };
}

function moveVectorToward(
  current: Vector3,
  target: Vector3,
  maxDistance: number,
  delta: Vector3,
) {
  delta.copy(target).sub(current);
  const distance = delta.length();

  if (distance <= maxDistance || distance === 0) {
    current.copy(target);
    return;
  }

  current.addScaledVector(delta, maxDistance / distance);
}
