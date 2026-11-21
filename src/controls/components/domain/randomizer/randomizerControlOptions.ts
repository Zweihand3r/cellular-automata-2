import {
  INSTRUMENT_RANDOMIZER_FOCUS_GROUPS,
  type InstrumentRandomizerFocusGroup,
  type InstrumentRandomizerFocusSelection,
  type VolumeRandomizerFocus,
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
} as const satisfies Record<InstrumentRandomizerFocusGroup, string>;

const FOCUS_GROUP_LABEL_BY_FOCUS = new Map<string, string>(
  (Object.keys(FOCUS_GROUP_LABELS) as InstrumentRandomizerFocusGroup[]).flatMap(
    (group) => INSTRUMENT_RANDOMIZER_FOCUS_GROUPS[group].map(
      (focus) => [focus, FOCUS_GROUP_LABELS[group]] as const,
    ),
  ),
);

// Groups come from the state's focus groups, so selects and Any agree: Forms
// arrange the picture, Patterns aim at one behaviour. Any and Random belong
// to neither and stay ungrouped at the top.
function createInstrumentFocusOption(
  value: InstrumentRandomizerFocusSelection,
  label: string,
): RandomizerFocusOption<InstrumentRandomizerFocusSelection> {
  const group = FOCUS_GROUP_LABEL_BY_FOCUS.get(value);

  return group === undefined ? { label, value } : { group, label, value };
}

export const RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS: readonly RandomizerFocusOption<
  InstrumentRandomizerFocusSelection
>[] = [
  createInstrumentFocusOption('any', 'Any'),
  createInstrumentFocusOption('random', 'Random'),
  createInstrumentFocusOption('structured', 'Structured'),
  createInstrumentFocusOption('kaleidoscope', 'Kaleidoscope'),
  createInstrumentFocusOption('organic', 'Organic'),
  createInstrumentFocusOption('maze', 'Maze'),
  createInstrumentFocusOption('bloom', 'Bloom'),
  createInstrumentFocusOption('circuit', 'Circuit'),
  createInstrumentFocusOption('traces', 'Traces'),
  createInstrumentFocusOption('domains', 'Domains'),
  createInstrumentFocusOption('waves', 'Waves'),
];

export const VOLUME_RANDOMIZER_FOCUS_OPTIONS = [
  { value: 'random', label: 'Random' },
  { value: 'structured', label: 'Structured' },
] as const satisfies readonly RandomizerFocusOption<VolumeRandomizerFocus>[];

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
