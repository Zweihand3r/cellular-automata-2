import {
  RulePresetListView,
  type RulePresetListItem,
} from './RulePresetListView';
import './RulePresetGroups.css';

export type RulePresetGroup = {
  id: string;
  items: readonly RulePresetListItem[];
  label: string;
};

export function RulePresetGroups({
  groups,
}: {
  groups: readonly RulePresetGroup[];
}) {
  return (
    <div className="rule-preset-family-groups">
      {groups.map((group) => (
        <section className="rule-preset-family-group" key={group.id}>
          <h3 className="rule-preset-family-title">{group.label}</h3>
          <RulePresetListView
            ariaLabel={`${group.label} rule presets`}
            items={group.items}
          />
        </section>
      ))}
    </div>
  );
}
