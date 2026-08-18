import { Star } from 'lucide-react';
import type {
  PatternCatalogueDefinition,
  PatternId,
} from '../../../../constants/patterns/patternDefinitions';
import { PATTERN_RIGHTS } from '../../../../constants/patterns/patternRights';
import type { DecodedPattern } from '../../../../simulation/patterns/decodePatternRle';
import {
  matchesPatternDocumentedRule,
} from '../../../../simulation/patterns/patternRules';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { usePatternCatalogueStore } from '../../../../state/usePatternCatalogueStore';
import { Button } from '../../ui/Button';
import {
  ButtonGroup,
  ButtonGroupButton,
} from '../../ui/ButtonGroup';
import type { PatternCatalogueRole } from './patternCatalogueRoles';
import {
  formatPatternCategory,
  formatPatternTag,
  getPatternRulePresentation,
} from './patternPresentation';
import './PatternDefinitionDetails.css';

type PatternDefinitionDetailsProps = {
  definition: PatternCatalogueDefinition;
  onApply?: (patternId: PatternId) => void;
  pattern: DecodedPattern;
  role: PatternCatalogueRole;
};

export function PatternDefinitionDetails({
  definition,
  onApply,
  pattern,
  role,
}: PatternDefinitionDetailsProps) {
  const favoritePatternIds = usePatternCatalogueStore(
    (state) => state.favoritePatternIds,
  );
  const activeRule = useInstrumentStore((state) => state.rule);
  const activeNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const togglePatternFavorite = usePatternCatalogueStore(
    (state) => state.togglePatternFavorite,
  );
  const patternRulePolicy = usePatternCatalogueStore(
    (state) => state.patternRulePolicy,
  );
  const rights = PATTERN_RIGHTS[definition.rights];
  const rule = getPatternRulePresentation(definition);
  const isFavorite = favoritePatternIds.includes(definition.id);
  const isDocumentedRuleActive = matchesPatternDocumentedRule(
    definition,
    activeRule,
    activeNeighborhoodMask,
  );
  const details = [
    { label: 'Rule', value: `${rule.name} \u00b7 ${rule.notation}` },
    { label: 'Neighborhood', value: rule.neighborhood },
    {
      label: 'Category',
      value: formatPatternCategory(definition.category),
    },
    { label: 'Size', value: `${pattern.width} \u00d7 ${pattern.height}` },
    { label: 'Occupied', value: String(pattern.occupiedCellCount) },
    ...(definition.tags?.length
      ? [{
          label: 'Tags',
          value: definition.tags.map(formatPatternTag).join(', '),
        }]
      : []),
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

      {!isDocumentedRuleActive && (
        <p className="pattern-definition-rule-status">
          {patternRulePolicy === 'documented'
            ? 'Pattern rule differs; it will be applied before use.'
            : 'Pattern rule differs; the current rule will be kept.'}
        </p>
      )}

      <div className={`pattern-definition-actions is-${role}`}>
        <Button
          aria-label={`${isFavorite ? 'Remove' : 'Add'} ${definition.name} ${
            isFavorite ? 'from' : 'to'
          } favorites`}
          aria-pressed={isFavorite}
          icon={(
            <Star
              aria-hidden="true"
              fill={isFavorite ? 'currentColor' : 'none'}
              size={14}
              strokeWidth={2.4}
            />
          )}
          title={`${isFavorite ? 'Remove from' : 'Add to'} favorites`}
          onClick={() => togglePatternFavorite(definition.id)}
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
      </div>
    </div>
  );
}
