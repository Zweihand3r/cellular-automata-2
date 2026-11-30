import {
  getSpecimen,
  ROLLING_SPECIMEN_IDS,
  type SpecimenId,
} from '../../../../constants/specimens';
import {
  INSTRUMENT_RANDOMIZER_FOCUS_GROUPS,
  VOLUME_RANDOMIZER_FOCUS_GROUPS,
  type InstrumentRandomizerFocusSelection,
  type RandomizerFocusGroup,
  type RegionPairingId,
  type VolumeRandomizerFocusSelection,
} from '../../../../state/randomizer/randomizerStrategyTypes';
import type {
  SelectItem,
  SelectOption,
} from '../../ui/select/selectOptionModel';

export type RandomizerFocusOption<TFocus extends string> = {
  // Options in a group show under its label in selects, and with its initial
  // in toolbar option lists.
  group?: string;
  label: string;
  value: TFocus;
};

const FOCUS_GROUP_LABELS = {
  form: 'Forms',
  pattern: 'Patterns',
} as const satisfies Record<RandomizerFocusGroup, string>;

// Groups come from each instrument's focus groups in state, so selects and
// Any agree: Forms arrange the picture, Patterns aim at one behaviour. Any
// and Random belong to neither and stay ungrouped at the top.
function createFocusOptions<TFocus extends string>(
  groups: Readonly<Record<RandomizerFocusGroup, readonly string[]>>,
  labels: readonly (readonly [value: TFocus, label: string])[],
): RandomizerFocusOption<TFocus>[] {
  const groupByFocus = new Map<string, string>(
    (Object.keys(FOCUS_GROUP_LABELS) as RandomizerFocusGroup[]).flatMap(
      (group) => groups[group].map(
        (focus) => [focus, FOCUS_GROUP_LABELS[group]] as const,
      ),
    ),
  );

  return labels.map(([value, label]) => {
    const group = groupByFocus.get(value);

    return group === undefined ? { label, value } : { group, label, value };
  });
}

// The Specimen selector's options: the rolling specimens, in table order
// (constants/specimens.ts).
export const SPECIMEN_OPTIONS: readonly { id: SpecimenId; label: string }[] =
  ROLLING_SPECIMEN_IDS.map((id) => ({ id, label: getSpecimen(id).name }));

export const REGION_PAIRING_OPTIONS = [
  { id: 'corona', label: 'Corona' },
  { id: 'rivers', label: 'Rivers' },
  { id: 'coast', label: 'Coast' },
  { id: 'mirror', label: 'Mirror' },
  { id: 'mandala', label: 'Mandala' },
] as const satisfies readonly { id: RegionPairingId; label: string }[];

export const RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS: readonly RandomizerFocusOption<
  InstrumentRandomizerFocusSelection
>[] = createFocusOptions<InstrumentRandomizerFocusSelection>(
  INSTRUMENT_RANDOMIZER_FOCUS_GROUPS,
  [
    ['any', 'Any'],
    ['random', 'Random'],
    ['structured', 'Structured'],
    ['kaleidoscope', 'Kaleidoscope'],
    ['organic', 'Organic'],
    ['regions', 'Regions'],
    ['maze', 'Maze'],
    ['bloom', 'Bloom'],
    ['circuit', 'Circuit'],
    ['traces', 'Traces'],
    ['islands', 'Islands'],
    ['waves', 'Waves'],
    ['geometric', 'Geometric'],
    ['worms', 'Worms'],
    ['microbes', 'Microbes'],
    ['specimens', 'Specimens'],
  ],
);

export const VOLUME_RANDOMIZER_FOCUS_OPTIONS: readonly RandomizerFocusOption<
  VolumeRandomizerFocusSelection
>[] = createFocusOptions<VolumeRandomizerFocusSelection>(
  VOLUME_RANDOMIZER_FOCUS_GROUPS,
  [
    ['any', 'Any'],
    ['random', 'Random'],
    ['structured', 'Structured'],
    ['kaleidoscope', 'Kaleidoscope'],
    ['organic', 'Organic'],
    ['crystal', 'Crystal'],
    ['bursts', 'Bursts'],
    ['fractals', 'Fractals'],
  ],
);

// Select items for focus options: ungrouped options in place, and each group
// as one labelled section at its first option.
export function createFocusSelectItems<TFocus extends string>(
  options: readonly RandomizerFocusOption<TFocus>[],
): SelectItem<TFocus>[] {
  const items: SelectItem<TFocus>[] = [];
  const groups = new Map<string, SelectOption<TFocus>[]>();

  for (const { group, label, value } of options) {
    if (group === undefined) {
      items.push({ label, value });
      continue;
    }

    let groupOptions = groups.get(group);

    if (!groupOptions) {
      groupOptions = [];
      groups.set(group, groupOptions);
      items.push({ kind: 'group', label: group, options: groupOptions });
    }

    groupOptions.push({ label, value });
  }

  return items;
}
