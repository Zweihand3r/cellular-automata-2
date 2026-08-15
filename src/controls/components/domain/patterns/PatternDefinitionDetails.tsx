import { Star } from 'lucide-react';
import type { PatternDefinition } from '../../../../constants/patterns/patternDefinitions';
import { PATTERN_RIGHTS } from '../../../../constants/patterns/patternRights';
import type { DecodedPattern } from '../../../../simulation/patterns/decodePatternRle';
import { Button } from '../../ui/Button';
import {
  ButtonGroup,
  ButtonGroupButton,
} from '../../ui/ButtonGroup';
import {
  PatternDocumentedRuleButton,
  PatternDocumentedRuleOverflow,
} from './PatternDocumentedRuleAction';
import type { PatternCatalogueRole } from './patternCatalogueRoles';
import {
  formatPatternTag,
  getPatternRulePresentation,
} from './patternPresentation';
import './PatternDefinitionDetails.css';

type PatternDefinitionDetailsProps = {
  definition: PatternDefinition;
  onApply?: (patternId: string) => void;
  pattern: DecodedPattern;
  role: PatternCatalogueRole;
};

export function PatternDefinitionDetails({
  definition,
  onApply,
  pattern,
  role,
}: PatternDefinitionDetailsProps) {
  const rights = PATTERN_RIGHTS[definition.rights];
  const rule = getPatternRulePresentation(definition);
  const details = [
    { label: 'Rule', value: `${rule.name} \u00b7 ${rule.notation}` },
    { label: 'Neighborhood', value: rule.neighborhood },
    { label: 'Size', value: `${pattern.width} \u00d7 ${pattern.height}` },
    { label: 'Occupied', value: String(pattern.occupiedCellCount) },
    {
      label: 'Behavior',
      value: definition.tags.map(formatPatternTag).join(', '),
    },
    ...(definition.period === undefined
      ? []
      : [{ label: 'Period', value: String(definition.period) }]),
    ...(definition.credit === undefined
      ? []
      : [{ label: 'Credit', value: definition.credit }]),
  ];

  return (
    <div className="pattern-definition-details">
      <div className="pattern-definition-details-grid">
        {details.map((detail) => (
          <div key={detail.label} className="pattern-definition-details-row">
            <span>{detail.label}</span>
            <span>{detail.value}</span>
          </div>
        ))}
      </div>

      <div className="pattern-definition-source">
        <span>{rights.attribution} \u00b7 {rights.license}</span>
        <a href={rights.url} target="_blank" rel="noreferrer">
          Rights and license
        </a>
      </div>

      <div className={`pattern-definition-actions is-${role}`}>
        <Button
          aria-label={`Favorite ${definition.name}`}
          icon={<Star aria-hidden="true" size={14} strokeWidth={2.4} />}
          title={`Favorite ${definition.name}`}
        />

        {role === 'browse' && (
          <>
            <Button
              aria-label={`Use ${definition.name} as a brush`}
            >
              Brush
            </Button>
            <ButtonGroup
              ariaLabel={`${definition.name} seed actions`}
              fullWidth
            >
              <ButtonGroupButton
                aria-label={`Seed ${definition.name} immediately`}
              >
                Seed
              </ButtonGroupButton>
              <ButtonGroupButton
                aria-label={`Open ${definition.name} in Seed Designer`}
              >
                Designer
              </ButtonGroupButton>
            </ButtonGroup>
          </>
        )}

        {role === 'seed' && (
          <ButtonGroup
            ariaLabel={`${definition.name} seed actions`}
            className="pattern-seed-action-group"
            fullWidth
          >
            <ButtonGroupButton
              aria-label={`Apply ${definition.name} to the grid`}
              onClick={() => onApply?.(definition.id)}
            >
              Apply
            </ButtonGroupButton>
            <ButtonGroupButton
              aria-label={`Open ${definition.name} in Seed Designer`}
            >
              Open in Designer
            </ButtonGroupButton>
          </ButtonGroup>
        )}

        {(role === 'browse' || role === 'seed') && (
          <PatternDocumentedRuleOverflow patternName={definition.name} />
        )}

        {(role === 'seed-designer'
          || role === 'brush'
          || role === 'brush-designer') && (
          <PatternDocumentedRuleButton patternName={definition.name} />
        )}
      </div>
    </div>
  );
}
