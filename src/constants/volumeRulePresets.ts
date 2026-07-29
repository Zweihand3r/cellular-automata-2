import type { VolumeNeighborhoodId } from '../state/volume/volumeTypes';
import { matchesVolumeRuleCounts } from '../simulation/volume/rules/volumeRule';
import type {
  NativeRuleArchetypeId,
  VolumeRuleArchetypeId,
} from '../simulation/rules/neighborhoodRuleRandomizer';
import { DEFAULT_VOLUME_RULES } from './volumeDefaults';

export type VolumeRulePreset = {
  id: string;
  name: string;
  neighborhoodId: VolumeNeighborhoodId;
  birth: readonly number[];
  survival: readonly number[];
};

// Moore-26 Life rules follow Carter Bays' published survival/birth notation,
// converted here to the instrument's birth/survival masks.
export const MOORE26_VOLUME_RULE_PRESETS: readonly VolumeRulePreset[] = [
  createVolumeRulePreset(
    'moore-26-life-4555',
    'Life 4555',
    'moore-26',
    [5],
    [4, 5],
  ),
  createVolumeRulePreset(
    'moore-26-life-5655',
    'Life 5655',
    'moore-26',
    [5],
    [5, 6],
  ),
  createVolumeRulePreset(
    'moore-26-life-5766',
    'Life 5766',
    'moore-26',
    DEFAULT_VOLUME_RULES['moore-26'].birth,
    DEFAULT_VOLUME_RULES['moore-26'].survival,
  ),
  createVolumeRulePreset(
    'moore-26-life-6855',
    'Life 6855',
    'moore-26',
    [5],
    [6, 7, 8],
  ),
  createVolumeRulePreset(
    'moore-26-life-23-5',
    'Life 23/5',
    'moore-26',
    [5],
    [2, 3],
  ),
  createVolumeRulePreset(
    'moore-26-life-25-5',
    'Life 25/5',
    'moore-26',
    [5],
    [2, 5],
  ),
  createVolumeRulePreset(
    'moore-26-life-27-5',
    'Life 27/5',
    'moore-26',
    [5],
    [2, 7],
  ),
  createVolumeRulePreset(
    'moore-26-life-35-5',
    'Life 35/5',
    'moore-26',
    [5],
    [3, 5],
  ),
  createVolumeRulePreset(
    'moore-26-life-36-5',
    'Life 36/5',
    'moore-26',
    [5],
    [3, 6],
  ),
  createVolumeRulePreset(
    'moore-26-life-37-5',
    'Life 37/5',
    'moore-26',
    [5],
    [3, 7],
  ),
  createVolumeRulePreset(
    'moore-26-life-38-5',
    'Life 38/5',
    'moore-26',
    [5],
    [3, 8],
  ),
  createVolumeRulePreset(
    'moore-26-life-4-5',
    'Life 4/5',
    'moore-26',
    [5],
    [4],
  ),
  createVolumeRulePreset(
    'moore-26-life-47-5',
    'Life 47/5',
    'moore-26',
    [5],
    [4, 7],
  ),
  createVolumeRulePreset(
    'moore-26-life-58-5',
    'Life 58/5',
    'moore-26',
    [5],
    [5, 8],
  ),
  createVolumeRulePreset(
    'moore-26-life-8-5',
    'Life 8/5',
    'moore-26',
    [5],
    [8],
  ),
  createVolumeRulePreset(
    'moore-26-life-57-6',
    'Life 57/6',
    'moore-26',
    [6],
    [5, 7],
  ),
  createVolumeRulePreset(
    'moore-26-light-speed-replicator',
    'Light-Speed Replicator',
    'moore-26',
    [5, 8],
    [5, 8],
  ),
  createVolumeRulePreset(
    'moore-26-life-b67-s57',
    'Life B67/S57',
    'moore-26',
    [6, 7],
    [5, 7],
  ),
  createVolumeRulePreset(
    'moore-26-life-b67-s67',
    'Life B67/S67',
    'moore-26',
    [6, 7],
    [6, 7],
  ),
  createVolumeRulePreset(
    'moore-26-branching',
    'Branching',
    'moore-26',
    [5],
    [4, 5, 6],
  ),
  createVolumeRulePreset(
    'moore-26-persistent',
    'Persistent',
    'moore-26',
    [6],
    [5, 6, 7, 8, 9],
  ),
  createVolumeRulePreset(
    'moore-26-dense-bloom',
    'Dense Bloom',
    'moore-26',
    [7],
    [6, 7, 8, 9, 10],
  ),
];

export const VON_NEUMANN6_VOLUME_RULE_PRESETS:
  readonly VolumeRulePreset[] = [
    createVolumeRulePreset(
      'von-neumann-6-face-life',
      'Face Life',
      'von-neumann-6',
      DEFAULT_VOLUME_RULES['von-neumann-6'].birth,
      DEFAULT_VOLUME_RULES['von-neumann-6'].survival,
    ),
    createVolumeRulePreset(
      'von-neumann-6-crystal-growth',
      'Crystal Growth',
      'von-neumann-6',
      [1],
      [1, 2],
    ),
    createVolumeRulePreset(
      'von-neumann-6-persistent',
      'Persistent',
      'von-neumann-6',
      [2],
      [2, 3, 4],
    ),
    createVolumeRulePreset(
      'von-neumann-6-pulse',
      'Pulse',
      'von-neumann-6',
      [2],
      [1],
    ),
  ];

export const VOLUME_RULE_PRESETS: readonly VolumeRulePreset[] = [
  ...MOORE26_VOLUME_RULE_PRESETS,
  ...VON_NEUMANN6_VOLUME_RULE_PRESETS,
];

export type VolumeRuleResearchArchetypeId =
  | NativeRuleArchetypeId
  | VolumeRuleArchetypeId;

const VOLUME_RULE_RESEARCH_TAGS:
Partial<Record<string, readonly VolumeRuleResearchArchetypeId[]>> = {
  'moore-26-life-4555': ['balanced', 'crystal'],
  'moore-26-life-5655': ['balanced', 'crystal'],
  'moore-26-life-5766': ['balanced', 'crystal'],
  'moore-26-life-6855': ['balanced', 'bloom', 'cloud', 'domain'],
  'moore-26-life-23-5': ['filament', 'maze'],
  'moore-26-life-25-5': ['filament', 'phoenix', 'sparse-geometry'],
  'moore-26-life-27-5': ['filament', 'sparse-geometry'],
  'moore-26-life-35-5': ['filament', 'maze'],
  'moore-26-life-36-5': ['maze'],
  'moore-26-life-37-5': ['filament', 'sparse-geometry'],
  'moore-26-life-38-5': ['filament'],
  'moore-26-life-4-5': ['phoenix'],
  'moore-26-life-47-5': ['filament', 'sparse-geometry'],
  'moore-26-life-58-5': ['filament', 'parity', 'sparse-geometry'],
  'moore-26-life-8-5': ['phoenix'],
  'moore-26-life-57-6': ['sparse-geometry'],
  'moore-26-light-speed-replicator': [
    'filament',
    'parity',
    'phoenix',
    'sparse-geometry',
  ],
  'moore-26-life-b67-s57': ['balanced', 'parity', 'sparse-geometry'],
  'moore-26-life-b67-s67': ['balanced', 'cloud', 'domain', 'parity'],
  'moore-26-branching': ['bloom', 'crystal', 'maze'],
  'moore-26-persistent': ['bloom', 'cloud', 'domain', 'maze'],
  'moore-26-dense-bloom': ['bloom', 'cloud', 'domain'],
  'von-neumann-6-face-life': [
    'balanced',
    'cloud',
    'crystal',
    'domain',
    'filament',
    'maze',
    'parity',
    'sparse-geometry',
  ],
  'von-neumann-6-crystal-growth': [
    'bloom',
    'crystal',
    'filament',
    'phoenix',
    'sparse-geometry',
  ],
  'von-neumann-6-persistent': [
    'balanced',
    'bloom',
    'cloud',
    'domain',
    'maze',
  ],
  'von-neumann-6-pulse': [
    'filament',
    'parity',
    'phoenix',
    'sparse-geometry',
  ],
};

export function getVolumeRulePresets(
  neighborhoodId: VolumeNeighborhoodId,
) {
  return VOLUME_RULE_PRESETS.filter(
    (preset) => preset.neighborhoodId === neighborhoodId,
  );
}

export function getVolumeRuleResearchAnchors(
  neighborhoodId: VolumeNeighborhoodId,
  archetypeId: VolumeRuleResearchArchetypeId,
) {
  return getVolumeRulePresets(neighborhoodId).filter((preset) =>
    VOLUME_RULE_RESEARCH_TAGS[preset.id]?.includes(archetypeId),
  );
}

export function findMatchingVolumeRulePreset(
  neighborhoodId: VolumeNeighborhoodId,
  birth: readonly number[],
  survival: readonly number[],
) {
  return getVolumeRulePresets(neighborhoodId).find(
    (preset) =>
      matchesVolumeRuleCounts(
        preset.birth,
        preset.survival,
        birth,
        survival,
      ),
  );
}

function createVolumeRulePreset(
  id: string,
  name: string,
  neighborhoodId: VolumeNeighborhoodId,
  birth: readonly number[],
  survival: readonly number[],
): VolumeRulePreset {
  return {
    id,
    name,
    neighborhoodId,
    birth,
    survival,
  };
}
