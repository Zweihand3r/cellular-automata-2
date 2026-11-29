import type { LucideIcon } from 'lucide-react';

export type SelectValue = string | number;

export type SelectOption<TValue extends SelectValue = SelectValue> = {
  kind?: 'option';
  icon?: LucideIcon;
  label: string;
  value: TValue;
  disabled?: boolean;
  /** Extra text a searchable Select matches besides the label. */
  keywords?: string;
};

export type SelectOptionGroup<TValue extends SelectValue = SelectValue> = {
  kind: 'group';
  label: string;
  options: readonly SelectOption<TValue>[];
};

export type SelectItem<TValue extends SelectValue = SelectValue> =
  | SelectOption<TValue>
  | SelectOptionGroup<TValue>;

export type IndexedSelectOption<TValue extends SelectValue> = {
  index: number;
  option: SelectOption<TValue>;
};

export type SelectOptionEntry<TValue extends SelectValue> =
  | {
      kind: 'group';
      index: number;
      label: string;
      options: IndexedSelectOption<TValue>[];
    }
  | {
      kind: 'option';
      option: IndexedSelectOption<TValue>;
    };

export type SelectOptionModel<TValue extends SelectValue> = {
  entries: SelectOptionEntry<TValue>[];
  options: SelectOption<TValue>[];
};

export function createSelectOptionModel<TValue extends SelectValue>(
  items: readonly SelectItem<TValue>[],
): SelectOptionModel<TValue> {
  const options: SelectOption<TValue>[] = [];
  const entries: SelectOptionEntry<TValue>[] = items.map(
    (item, entryIndex) => {
      if (item.kind === 'group') {
        return {
          kind: 'group',
          index: entryIndex,
          label: item.label,
          options: item.options.map((option) => {
            const indexedOption = { index: options.length, option };
            options.push(option);
            return indexedOption;
          }),
        };
      }

      const indexedOption = { index: options.length, option: item };
      options.push(item);

      return {
        kind: 'option',
        option: indexedOption,
      };
    },
  );

  return { entries, options };
}

export function findSelectOption<TValue extends SelectValue>(
  items: readonly SelectItem<TValue>[],
  value: TValue,
) {
  for (const item of items) {
    if (item.kind === 'group') {
      const option = item.options.find((candidate) => candidate.value === value);

      if (option) {
        return option;
      }
    } else if (item.value === value) {
      return item;
    }
  }

  return undefined;
}

export function getEnabledOptionIndexes<TValue extends SelectValue>(
  options: readonly SelectOption<TValue>[],
) {
  return options
    .map((option, index) => (option.disabled ? -1 : index))
    .filter((index) => index >= 0);
}

export function getEnabledOptionIndex<TValue extends SelectValue>(
  options: readonly SelectOption<TValue>[],
  preferredIndex: number,
  direction: 1 | -1,
) {
  if (options.length === 0) {
    return 0;
  }

  let nextIndex = wrapIndex(preferredIndex, options.length);

  for (let attempt = 0; attempt < options.length; attempt += 1) {
    if (!options[nextIndex]?.disabled) {
      return nextIndex;
    }

    nextIndex = wrapIndex(nextIndex + direction, options.length);
  }

  return 0;
}

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

/** Letters and digits only, so "B36/S23" and "b36s23" match each other. */
export function normalizeSelectSearchText(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/** True when the text contains every whitespace-separated term of the query. */
export function matchesSelectSearch(text: string, query: string) {
  const terms = query
    .trim()
    .split(/\s+/)
    .map(normalizeSelectSearchText)
    .filter(Boolean);
  const normalizedText = normalizeSelectSearchText(text);

  return terms.every((term) => normalizedText.includes(term));
}

/**
 * Keeps options whose label or keywords match the query; groups keep their
 * matching options and drop when empty.
 */
export function filterSelectItems<TValue extends SelectValue>(
  items: readonly SelectItem<TValue>[],
  query: string,
): readonly SelectItem<TValue>[] {
  if (normalizeSelectSearchText(query) === '') {
    return items;
  }

  const matches = (option: SelectOption<TValue>) => matchesSelectSearch(
    `${option.label} ${option.keywords ?? ''}`,
    query,
  );

  return items.flatMap((item): SelectItem<TValue>[] => {
    if (item.kind !== 'group') {
      return matches(item) ? [item] : [];
    }

    const options = item.options.filter(matches);

    return options.length > 0 ? [{ ...item, options }] : [];
  });
}
