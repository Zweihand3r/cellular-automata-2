import type { Quaternion, Vector3 } from 'three';
import type { CameraNavigationMode, CameraProjection } from '../../constants/camera';
import type { SceneForm } from '../../constants/scene';

/** Runtime-only checkpoint used when grid configuration recreates the engine. */
export type SceneCameraPose = {
  position: Vector3;
  quaternion: Quaternion;
  target: Vector3;
  projection: CameraProjection;
  navigationMode: CameraNavigationMode;
  zoom: number;
  visibleHeight: number;
  normalDistance: number;
};

export type SceneCameraPoses = Partial<Record<SceneForm, SceneCameraPose>>;
