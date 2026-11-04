import { Box3, MathUtils, Vector3 } from 'three';

/** A snapshot of the flat viewport, expressed on Plane's ground in cell units. */
export type PlaneCameraFrame = {
  centerX: number;
  centerZ: number;
  visibleHeight: number;
};

export function cameraViewDirection(elevation: number, azimuth: number) {
  // OrbitControls makes its polar angle safe by this epsilon too. Keep -Z up on screen.
  if (elevation === 90) return new Vector3(0, 1, 1e-6).normalize();
  const polar = MathUtils.degToRad(90 - elevation);
  const yaw = MathUtils.degToRad(azimuth);
  return new Vector3(
    Math.sin(polar) * Math.sin(yaw),
    Math.cos(polar),
    Math.sin(polar) * Math.cos(yaw),
  );
}

/** Frame all eight corners, including their depth, for a preset's viewing direction. */
export function getBoxCameraFraming(
  bounds: Box3,
  target: Vector3,
  direction: Vector3,
  aspect: number,
  fov: number,
) {
  const right = new Vector3().crossVectors(new Vector3(0, 1, 0), direction).normalize();
  const up = new Vector3().crossVectors(direction, right).normalize();
  const tangent = Math.tan(MathUtils.degToRad(fov) * 0.5);
  const offset = new Vector3();
  let distance = 0;
  let verticalSpan = 0;
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        offset.set(x, y, z).sub(target);
        const halfSpan = Math.max(Math.abs(offset.dot(up)), Math.abs(offset.dot(right)) / aspect) * 1.05;
        distance = Math.max(distance, offset.dot(direction) + halfSpan / tangent);
        verticalSpan = Math.max(verticalSpan, halfSpan * 2);
      }
    }
  }
  return { distance, verticalSpan };
}
