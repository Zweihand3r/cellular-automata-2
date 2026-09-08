import { Star } from 'lucide-react';
import type { PatternCatalogueDefinition } from '../../../../constants/patterns/patternDefinitions';
import { PATTERN_RIGHTS } from '../../../../constants/patterns/patternRights';
import { getPatternGridFit } from '../../../../simulation/patterns/fixedPattern';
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
import { Toggle } from '../../ui/Toggle';
import type { PatternCatalogueRole } from './patternCatalogueRoles';
import {
  formatPatternCategory,
  formatPatternTag,
  getPatternRulePresentation,
} from './patternPresentation';
import './PatternDefinitionDetails.css';

type PatternDefinitionDetailsProps = {
  definition: PatternCatalogueDefinition;
  onApply?: () => void;
  onBrush?: () => void;
  onOpenSeedDesigner?: () => void;
  onSeed?: () => void;
  payloadAvailable: boolean;
  patternHeight: number;
  patternWidth: number;
  role: PatternCatalogueRole;
};

export function PatternDefinitionDetails({
  definition,
  onApply,
  onBrush,
  onOpenSeedDesigner,
  onSeed,
  payloadAvailable,
  patternHeight,
  patternWidth,
  role,
}: PatternDefinitionDetailsProps) {
  const favoritePatternIds = usePatternCatalogueStore(
    (state) => state.favoritePatternIds,
  );
  const activeRule = useInstrumentStore((state) => state.rule);
  const activeNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const togglePatternFavorite = usePatternCatalogueStore(
    (state) => state.togglePatternFavorite,
  );
  const patternRulePolicy = usePatternCatalogueStore(
    (state) => state.patternRulePolicy,
  );
  const rights = PATTERN_RIGHTS[definition.rights];
  const rule = getPatternRulePresentation(definition);
  const isFavorite = favoritePatternIds.includes(definition.id);
  const favoriteIsOnlyAction = role !== 'browse' && role !== 'seed';
  const isDocumentedRuleActive = matchesPatternDocumentedRule(
    definition,
    activeRule,
    activeNeighborhoodMask,
  );
  const gridIsReady = gridMetrics.columns > 0 && gridMetrics.rows > 0;
  const gridFit = getPatternGridFit(
    patternWidth,
    patternHeight,
    gridMetrics.columns,
    gridMetrics.rows,
  );
  const details = [
    { label: 'Rule', value: `${rule.name} \u00b7 ${rule.notation}` },
    { label: 'Neighborhood', value: rule.neighborhood },
    {
      label: 'Category',
      value: formatPatternCategory(definition.category),
    },
    { label: 'Size', value: `${patternWidth} \u00d7 ${patternHeight}` },
    { label: 'Occupied', value: String(definition.occupiedCellCount) },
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

      {gridIsReady && !gridFit.fits && (
        <p className="pattern-definition-grid-status">
          Current grid: {gridMetrics.columns} \u00d7 {gridMetrics.rows}. This{' '}
          {patternWidth} \u00d7 {patternHeight} pattern will be clipped; its
          documented behavior may not reproduce.
        </p>
      )}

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

      <div className={[
        'pattern-definition-actions',
        `is-${role}`,
        favoriteIsOnlyAction ? 'has-favorite-only' : '',
      ].filter(Boolean).join(' ')}>
        <Toggle
          aria-label={`${isFavorite ? 'Remove' : 'Add'} ${definition.name} ${
            isFavorite ? 'from' : 'to'
          } favorites`}
          icon={(
            <Star
              aria-hidden="true"
              fill="none"
              size={14}
              strokeWidth={2.4}
            />
          )}
          pressed={isFavorite}
          pressedIcon={(
            <Star
              aria-hidden="true"
              fill="currentColor"
              size={14}
              strokeWidth={2.4}
            />
          )}
          fullWidth={favoriteIsOnlyAction}
          title={`${isFavorite ? 'Remove from' : 'Add to'} favorites`}
          onToggle={() => togglePatternFavorite(definition.id)}
        >
          {favoriteIsOnlyAction
            ? `${isFavorite ? 'Remove from' : 'Add to'} Favorites`
            : undefined}
        </Toggle>

        {role === 'browse' && (
          <>
            <Button
              aria-label={`Use ${definition.name} as a brush`}
              disabled={!payloadAvailable}
              onClick={onBrush}
            >
              Brush
            </Button>
            <ButtonGroup
              ariaLabel={`${definition.name} seed actions`}
              fullWidth
            >
              <ButtonGroupButton
                aria-label={`Seed ${definition.name} immediately`}
                disabled={!payloadAvailable}
                onClick={onSeed}
              >
                Seed
              </ButtonGroupButton>
              <ButtonGroupButton
                aria-label={`Open ${definition.name} in Seed Designer`}
                disabled={!payloadAvailable}
                onClick={onOpenSeedDesigner}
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
              disabled={!payloadAvailable}
              onClick={onApply}
            >
              Apply
            </ButtonGroupButton>
            <ButtonGroupButton
              aria-label={`Open ${definition.name} in Seed Designer`}
              disabled={!payloadAvailable}
              onClick={onOpenSeedDesigner}
            >
              Open in Designer
            </ButtonGroupButton>
          </ButtonGroup>
        )}
      </div>
    </div>
  );
}
