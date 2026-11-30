import { Euler, Quaternion, Vector3, type PerspectiveCamera } from 'three';
import type { FlyCameraSettings } from '../../constants/camera';
import { clamp } from '../../utilities/numberUtils';

const MAX_FRAME_DELTA_SECONDS = 0.05;
const LOOK_RADIANS_PER_PIXEL = 0.002;
const MIN_POLAR_ANGLE = 0.02;
const MAX_POLAR_ANGLE = Math.PI - 0.02;
/** Shift multiplies fly speed while held. */
const BOOST_MULTIPLIER = 3;
/** One wheel notch while flying scales the stored fly speed by this factor. */
const SPEED_WHEEL_FACTOR = 1.15;
const WHEEL_PIXELS_PER_NOTCH = 100;
const FLYING_CLASS = 'is-camera-flying';
const MOVEMENT_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyQ',
  'KeyE',
]);

/** Canvas event a wheel turn fires during flight; detail is the speed factor. */
export const FLY_SPEED_SCALE_EVENT = 'camera-fly-speed-scale';

// Only one canvas flies at a time; shortcuts read this regardless of listener order.
let flightActive = false;

/** True for a movement key while any camera is flying. */
export function isFlyMovementKey(event: KeyboardEvent) {
  return flightActive && MOVEMENT_CODES.has(event.code);
}

/**
 * Hold-right-button flight, shared by 2.5D and Volume: pressing the right
 * button starts flight (pointer lock when granted, drag look otherwise),
 * releasing it, Esc, blur, or disabling ends it. Movement keys belong to
 * flight only while it lasts. The owner hands the camera between Orbit and
 * flight through onFlightChange.
 */
export class FlyCameraController {
  private readonly pressedKeys = new Set<string>();
  private readonly velocity = new Vector3();
  private readonly direction = new Vector3();
  private readonly forward = new Vector3();
  private readonly right = new Vector3();
  private readonly targetVelocity = new Vector3();
  private readonly velocityDelta = new Vector3();
  private readonly previousPosition = new Vector3();
  private readonly previousQuaternion = new Quaternion();
  private readonly euler = new Euler(0, 0, 0, 'YXZ');
  private readonly camera: PerspectiveCamera;
  private readonly canvas: HTMLCanvasElement;
  private readonly onFlightChange: (flying: boolean) => void;
  private enabled = false;
  private flying = false;
  private boost = false;
  private disposed = false;
  private lockAcquired = false;
  private lockRevision = 0;
  private settings: FlyCameraSettings;

  constructor(
    camera: PerspectiveCamera,
    canvas: HTMLCanvasElement,
    settings: FlyCameraSettings,
    onFlightChange: (flying: boolean) => void,
  ) {
    this.camera = camera;
    this.canvas = canvas;
    this.settings = settings;
    this.onFlightChange = onFlightChange;

    const ownerDocument = canvas.ownerDocument;
    canvas.addEventListener('mousedown', this.handleMouseDown);
    canvas.addEventListener('contextmenu', this.handleContextMenu);
    canvas.addEventListener('wheel', this.handleWheel, { passive: false });
    ownerDocument.addEventListener('mousemove', this.handleMouseMove);
    ownerDocument.addEventListener('pointerlockchange', this.handlePointerLockChange);
    ownerDocument.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('mouseup', this.handleMouseUp, true);
    window.addEventListener('keydown', this.handleKeyDown, true);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  get isFlying() {
    return this.flying;
  }

  setEnabled(enabled: boolean) {
    if (this.disposed || this.enabled === enabled) {
      return;
    }

    this.enabled = enabled;

    if (!enabled) {
      this.endFlight();
    }
  }

  setSettings(settings: FlyCameraSettings) {
    this.settings = settings;
  }

  update(deltaSeconds: number) {
    if (!this.flying) return false;

    const delta = Math.min(
      Math.max(deltaSeconds, 0),
      MAX_FRAME_DELTA_SECONDS,
    );
    const { acceleration, braking } = this.settings;
    const speed = this.settings.speed * (this.boost ? BOOST_MULTIPLIER : 1);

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

  /** Ends flight and hands the camera back to the owner's Orbit. */
  endFlight() {
    this.stopFlight(true);
  }

  dispose() {
    this.stopFlight(false);
    this.enabled = false;
    this.disposed = true;
    const ownerDocument = this.canvas.ownerDocument;
    this.canvas.removeEventListener('mousedown', this.handleMouseDown);
    this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
    this.canvas.removeEventListener('wheel', this.handleWheel);
    ownerDocument.removeEventListener('mousemove', this.handleMouseMove);
    ownerDocument.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    ownerDocument.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('mouseup', this.handleMouseUp, true);
    window.removeEventListener('keydown', this.handleKeyDown, true);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
  }

  private startFlight(boost: boolean) {
    this.flying = true;
    flightActive = true;
    this.boost = boost;
    this.lockAcquired = false;
    this.resetMotion();
    this.canvas.classList.add(FLYING_CLASS);
    this.onFlightChange(true);
    this.consumeCameraChange();
    void this.requestPointerLock();
  }

  private stopFlight(notify: boolean) {
    if (!this.flying) return;
    this.flying = false;
    flightActive = false;
    this.boost = false;
    this.lockRevision += 1;
    this.resetMotion();
    this.canvas.classList.remove(FLYING_CLASS);
    this.releasePointerLock();
    if (notify) this.onFlightChange(false);
  }

  private async requestPointerLock() {
    if (typeof this.canvas.requestPointerLock !== 'function') return;
    const revision = this.lockRevision;

    try {
      await this.canvas.requestPointerLock();

      // The button may have been released before the grant arrived.
      if (!this.flying || revision !== this.lockRevision) {
        this.releasePointerLock();
      }
    } catch {
      // A denied lock leaves drag look, which stops at the screen edge.
    }
  }

  private releasePointerLock() {
    const ownerDocument = this.canvas.ownerDocument;

    if (ownerDocument.pointerLockElement === this.canvas) {
      ownerDocument.exitPointerLock();
    }
  }

  private resolveInputDirection() {
    const forwardInput = Number(this.pressedKeys.has('KeyW'))
      - Number(this.pressedKeys.has('KeyS'));
    const rightInput = Number(this.pressedKeys.has('KeyD'))
      - Number(this.pressedKeys.has('KeyA'));
    const upInput = Number(this.pressedKeys.has('KeyE'))
      - Number(this.pressedKeys.has('KeyQ'));

    this.forward.set(0, 0, -1).applyQuaternion(this.camera.quaternion);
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

  private handleMouseDown = (event: MouseEvent) => {
    if (event.button !== 2 || !this.enabled || this.disposed || this.flying) {
      return;
    }

    event.preventDefault();
    this.startFlight(event.shiftKey);
  };

  private handleMouseUp = (event: MouseEvent) => {
    if (event.button === 2) this.endFlight();
  };

  // Right-button release would otherwise open the browser menu.
  private handleContextMenu = (event: MouseEvent) => {
    if (this.enabled) event.preventDefault();
  };

  // Yaw around world up and clamped pitch, matching PointerLockControls.
  private handleMouseMove = (event: MouseEvent) => {
    if (!this.flying) return;
    this.boost = event.shiftKey;
    this.euler.setFromQuaternion(this.camera.quaternion);
    this.euler.y -= event.movementX * LOOK_RADIANS_PER_PIXEL;
    this.euler.x -= event.movementY * LOOK_RADIANS_PER_PIXEL;
    this.euler.x = clamp(
      this.euler.x,
      Math.PI / 2 - MAX_POLAR_ANGLE,
      Math.PI / 2 - MIN_POLAR_ANGLE,
    );
    this.camera.quaternion.setFromEuler(this.euler);
  };

  private handleWheel = (event: WheelEvent) => {
    if (!this.flying) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const pixels = event.deltaMode === WheelEvent.DOM_DELTA_LINE
      ? event.deltaY * 33
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
        ? event.deltaY * 800
        : event.deltaY;
    const notches = clamp(pixels / WHEEL_PIXELS_PER_NOTCH, -1, 1);

    if (notches === 0) return;
    this.canvas.dispatchEvent(new CustomEvent<number>(FLY_SPEED_SCALE_EVENT, {
      detail: SPEED_WHEEL_FACTOR ** -notches,
    }));
  };

  private handlePointerLockChange = () => {
    if (this.canvas.ownerDocument.pointerLockElement === this.canvas) {
      this.lockAcquired = true;
    } else if (this.flying && this.lockAcquired) {
      // Esc released the lock while the button was still held.
      this.endFlight();
    }
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    if (!this.flying) return;
    this.boost = event.shiftKey;

    if (
      event.ctrlKey || event.metaKey || event.altKey
      || !MOVEMENT_CODES.has(event.code)
    ) {
      return;
    }

    event.preventDefault();
    this.pressedKeys.add(event.code);
  };

  private handleKeyUp = (event: KeyboardEvent) => {
    this.boost = this.flying && event.shiftKey;
    this.pressedKeys.delete(event.code);
  };

  private handleBlur = () => {
    this.endFlight();
  };

  private handleVisibilityChange = () => {
    if (document.visibilityState !== 'visible') {
      this.endFlight();
    }
  };
}

/** Subscribes to wheel speed changes made during flight on this canvas. */
export function listenForFlySpeedScale(
  canvas: HTMLCanvasElement | null,
  onScale: (factor: number) => void,
) {
  if (!canvas) return undefined;
  const handleScale = (event: Event) => {
    onScale((event as CustomEvent<number>).detail);
  };
  canvas.addEventListener(FLY_SPEED_SCALE_EVENT, handleScale);
  return () => canvas.removeEventListener(FLY_SPEED_SCALE_EVENT, handleScale);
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
