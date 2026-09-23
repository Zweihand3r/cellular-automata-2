import type { LucideIcon } from 'lucide-react';

export type SelectValue = string | number;

export type SelectOption<TValue extends SelectValue = SelectValue> = {
  kind?: 'option';
  icon?: LucideIcon;
  label: string;
  value: TValue;
  disabled?: boolean;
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
