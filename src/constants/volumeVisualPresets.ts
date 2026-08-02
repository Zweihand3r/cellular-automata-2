import {
  DECAY_GRADIENT_PRESETS,
  type AgeGradientStop,
} from './visualPresets';

export type RefractoryGradientArchetypeId =
  | 'flow'
  | 'echo'
  | 'stain';

export type RefractoryGradientArchetypeOption = {
  id: RefractoryGradientArchetypeId;
  label: string;
};

export const REFRACTORY_GRADIENT_ARCHETYPES:
RefractoryGradientArchetypeOption[] = [
  { id: 'flow', label: 'Flow' },
  { id: 'echo', label: 'Echo' },
  { id: 'stain', label: 'Stain' },
];

export type RefractoryGradientPreset = {
  aliveColor: string;
  backgroundColor: string;
  id: string;
  name: string;
  stops: AgeGradientStop[];
};

const STATE_HEAT_PRESET: RefractoryGradientPreset = {
  aliveColor: '#ffff00',
  backgroundColor: '#000000',
  id: 'state-heat',
  name: 'State Heat',
  stops: [
    { color: '#ff9a00', position: 0 },
    { color: '#ff3d00', position: 50 },
    { color: '#a80000', position: 100 },
  ],
};

export const REFRACTORY_GRADIENT_PRESETS:
readonly RefractoryGradientPreset[] = [
  STATE_HEAT_PRESET,
  ...DECAY_GRADIENT_PRESETS.map((preset) => ({
    aliveColor: preset.aliveColor,
    backgroundColor: preset.backgroundColor,
    id: `refractory-${preset.id}`,
    name: preset.name,
    stops: preset.stops,
  })),
];
