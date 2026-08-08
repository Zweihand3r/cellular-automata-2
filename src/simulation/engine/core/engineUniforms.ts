import { Vector3 } from 'three';
import { MAX_LINEAGES } from '../../../constants/lineages';
import {
  MAX_AGE_GRADIENT_STOPS,
  type CompiledGradient,
} from '../../../constants/visualPresets';

export function createVector(color: [number, number, number]) {
  return new Vector3(color[0], color[1], color[2]);
}

export function areColorsEqual(vector: Vector3, color: [number, number, number]) {
  return vector.x === color[0] && vector.y === color[1] && vector.z === color[2];
}

export function createGradientColorUniforms(gradient: CompiledGradient) {
  return padUniformArray(
    gradient.colors.map((color) => createVector(color)),
    () => new Vector3(1, 1, 1),
  );
}

export function createGradientPositionUniforms(gradient: CompiledGradient) {
  return padUniformArray(gradient.positions, () => 1);
}

export function createLineageColorUniforms(colors: [number, number, number][]) {
  return Array.from({ length: MAX_LINEAGES }, (_, index) =>
    createVector(colors[index] ?? colors[0] ?? [1, 1, 1]),
  );
}

export function padUniformArray<T>(values: T[], createFallback: () => T) {
  return Array.from({ length: MAX_AGE_GRADIENT_STOPS }, (_, index) =>
    values[index] ?? createFallback(),
  );
}
