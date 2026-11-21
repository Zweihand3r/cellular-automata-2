import type { RandomizerFocusOption } from './randomizerControlOptions';

// The Randomizer screen's section buttons follow the Focus, so their label
// names the focus they will use ("Randomize seed · Organic"), or Any when
// Any will pick one. Panel and toolbar section buttons roll Random.
export function formatSectionRollLabel(
  action: string,
  focus: string | null,
  options: readonly RandomizerFocusOption<string>[],
) {
  const focusLabel = focus === null
    ? 'Any'
    : options.find((option) => option.value === focus)?.label ?? focus;

  return `${action} · ${focusLabel}`;
}
