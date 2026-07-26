import {
  createLineageLabel,
  DEFAULT_LINEAGE_IDENTITIES,
  INACTIVE_LINEAGE_COLOR,
  type Lineage,
} from '../../constants/lineages';
import {
  choose,
  randomFloat,
  randomInteger,
  rollChance,
} from '../../utilities/randomUtils';
import type {
  VolumeInstrumentState,
} from '../volume/volumeTypes';
import type {
  VolumeInstrumentArchetypeSelection,
} from './volumeRandomizerTypes';

export function createRandomVolumeLineagePatch(
  state: VolumeInstrumentState,
  instrumentArchetype: VolumeInstrumentArchetypeSelection = 'any',
  reapplySeed = true,
): Partial<VolumeInstrumentState> {
  const count = instrumentArchetype === 'structured'
    ? randomInteger(2, 4)
    : randomInteger(1, 5);
  const lineages = createRandomLineages(count);
  const lineageFeaturesEnabled = lineages.length > 1;
  const selectedLineage = choose(lineages);

  return {
    lineageColorEnabled: lineageFeaturesEnabled,
    lineageMixAmount: lineageFeaturesEnabled
      ? randomFloat(0.58, 1)
      : state.lineageMixAmount,
    lineageMutation: { type: 'reset-to-indexed' },
    lineageMutationToken: state.lineageMutationToken + 1,
    lineages,
    seedLineageStampMode:
      lineageFeaturesEnabled && rollChance(0.18) ? 'selected' : 'all',
    selectedLineageId: selectedLineage.id,
    ...(reapplySeed
      ? { seedApplyToken: state.seedApplyToken + 1 }
      : {}),
  };
}

function createRandomLineages(count: number): Lineage[] {
  if (count <= 1) {
    return [{
      color: INACTIVE_LINEAGE_COLOR,
      id: 0,
      label: createLineageLabel(0),
    }];
  }

  const identities = shuffle(DEFAULT_LINEAGE_IDENTITIES);

  return Array.from({ length: count }, (_, id) => ({
    color: identities[id].color,
    id,
    label: createLineageLabel(id),
  }));
}

function shuffle<T>(values: readonly T[]) {
  const shuffled = [...values];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = randomInteger(0, index);
    [shuffled[index], shuffled[target]] = [
      shuffled[target],
      shuffled[index],
    ];
  }

  return shuffled;
}
