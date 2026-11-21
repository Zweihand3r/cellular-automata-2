import {
  INSTRUMENT_RANDOMIZER_VARIED_FOCUS_IDS,
  type InstrumentRandomizerFocus,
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

const VARIED_FOCUS_IDS: ReadonlySet<string> = new Set(
  INSTRUMENT_RANDOMIZER_VARIED_FOCUS_IDS,
);

// Groups come from the state's varied list, so selects and Any agree: varied
// focuses keep rolls broad, tuned ones aim at one look.
function createInstrumentFocusOption(
  value: InstrumentRandomizerFocus,
  label: string,
): RandomizerFocusOption<InstrumentRandomizerFocus> {
  return { group: VARIED_FOCUS_IDS.has(value) ? 'Varied' : 'Tuned', label, value };
}

export const RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS: readonly RandomizerFocusOption<
  InstrumentRandomizerFocusSelection
>[] = [
  { value: 'any', label: 'Any' },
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
