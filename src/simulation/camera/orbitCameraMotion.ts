import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { OrthographicCamera, PerspectiveCamera } from 'three';

/** Drain residual damping without moving the current camera or its target. */
export function clearOrbitCameraMotion(controls: OrbitControls) {
  const camera = controls.object;
  if (!(camera instanceof OrthographicCamera || camera instanceof PerspectiveCamera)) return;
  const position = camera.position.clone();
  const quaternion = camera.quaternion.clone();
  const target = controls.target.clone();
  const zoom = camera.zoom;
  const damping = controls.enableDamping;
  const autoRotate = controls.autoRotate;
  controls.enableDamping = false;
  controls.autoRotate = false;
  controls.update();
  camera.position.copy(position);
  camera.quaternion.copy(quaternion);
  camera.zoom = zoom;
  controls.target.copy(target);
  camera.updateProjectionMatrix();
  controls.enableDamping = damping;
  controls.autoRotate = autoRotate;
}
