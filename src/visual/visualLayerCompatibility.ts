import type { ShadingMode } from '../constants/visualPresets';
import type { VisualLayers } from '../constants/visualLayers';

export function legacyShadingModeToVisualLayers(
  mode: ShadingMode,
): VisualLayers {
  switch (mode) {
    case 'mono':
      return { age: false, refractory: false, trails: false };
    case 'age':
      return { age: true, refractory: false, trails: false };
    case 'decay':
      return { age: false, refractory: false, trails: true };
    case 'lifecycle':
      return { age: true, refractory: false, trails: true };
    case 'refractory':
      return { age: false, refractory: true, trails: false };
  }
}

export function visualLayersToLegacyShadingMode(
  layers: VisualLayers,
): ShadingMode {
  if (layers.refractory) {
    return 'refractory';
  }

  if (layers.age && layers.trails) {
    return 'lifecycle';
  }

  if (layers.trails) {
    return 'decay';
  }

  if (layers.age) {
    return 'age';
  }

  return 'mono';
}
