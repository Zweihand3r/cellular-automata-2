import type { RandomizerFocusOption } from './randomizerControlOptions';

// The Focus label's "Last used" line: the focus the last Randomize used,
// whatever the Focus select shows now. Undefined until the first Randomize
// this session.
export function formatLastUsedFocusSummary(
  lastUsedFocus: string | null,
  options: readonly RandomizerFocusOption<string>[],
) {
  if (lastUsedFocus === null) {
    return undefined;
  }

  const label = options.find((option) => option.value === lastUsedFocus)?.label
    ?? lastUsedFocus;

  return `Last used: ${label}`;
}
