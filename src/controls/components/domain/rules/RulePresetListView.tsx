import type { RulePresetButtonProps } from './RulePresetButton';
import { RulePresetButton } from './RulePresetButton';
import './RulePresetListView.css';

export type RulePresetListItem =
  & Pick<
    RulePresetButtonProps,
    | 'cautionMessage'
    | 'isActive'
    | 'name'
    | 'notation'
    | 'onSelect'
    | 'prefixLabel'
    | 'prefixTitle'
    | 'subtitle'
  >
  & {
    id: string;
  };

export function RulePresetListView({
  ariaLabel,
  items,
}: {
  ariaLabel: string;
  items: readonly RulePresetListItem[];
}) {
  return (
    <div
      aria-label={ariaLabel}
      className="rule-preset-list"
      role="group"
    >
      {items.map(({ id, ...item }) => (
        <RulePresetButton key={id} {...item} />
      ))}
    </div>
  );
}
