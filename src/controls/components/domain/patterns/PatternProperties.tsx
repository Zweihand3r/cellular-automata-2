import type { PatternDefinition } from '../../../../constants/patterns/patternDefinitions';
import {
  formatPatternCategory,
  formatPatternTag,
  getPatternRulePresentation,
} from './patternPresentation';
import './PatternProperties.css';

export function PatternProperties({
  definition,
  width = definition.width,
  height = definition.height,
}: {
  definition: PatternDefinition;
  width?: number;
  height?: number;
}) {
  const rule = getPatternRulePresentation(definition);
  const details = [
    { label: 'Rule', value: `${rule.name} \u00b7 ${rule.notation}` },
    { label: 'Neighborhood', value: rule.neighborhood },
    { label: 'Category', value: formatPatternCategory(definition.category) },
    { label: 'Size', value: `${width} \u00d7 ${height}` },
    { label: 'Occupied', value: String(definition.occupiedCellCount) },
    ...(definition.tags?.length
      ? [{ label: 'Tags', value: definition.tags.map(formatPatternTag).join(', ') }]
      : []),
    ...(definition.period === undefined ? [] : [{ label: 'Period', value: String(definition.period) }]),
    ...(definition.credit === undefined ? [] : [{ label: 'Credit', value: definition.credit }]),
  ];
  return (
    <div className="pattern-properties">
      {details.map((detail) => (
        <div key={detail.label} className="pattern-properties-row">
          <span>{detail.label}</span>
          <span>{detail.value}</span>
        </div>
      ))}
    </div>
  );
}
