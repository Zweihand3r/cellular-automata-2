import { BookOpen } from 'lucide-react';
import type { PatternId } from '../../../../constants/patterns/patternDefinitions';
import {
  getFixedPatternFootprint,
  type FixedPatternSelection,
} from '../../../../simulation/patterns/fixedPattern';
import { getPatternDefinition } from '../../../../simulation/patterns/patternCatalog';
import type { PatternRulePolicy } from '../../../../state/usePatternCatalogueStore';
import { ControlSummary } from '../../layout/ControlSummary';
import { Button } from '../../ui/Button';
import { PatternPicker } from './PatternPicker';
import { formatPatternCategory } from './patternPresentation';

export function FixedPatternSummary({
  detail = 'footprint',
  onPatternCatalogueOpen,
  onPatternSelect,
  onRulePolicyChange,
  rulePolicyLabel,
  selection,
}: {
  detail?: 'category' | 'footprint';
  onPatternCatalogueOpen: () => void;
  onPatternSelect?: (patternId: PatternId) => void;
  onRulePolicyChange?: (policy: PatternRulePolicy) => void;
  rulePolicyLabel?: string;
  selection: FixedPatternSelection;
}) {
  const definition = getPatternDefinition(selection.patternId);
  const footprint = getFixedPatternFootprint(selection);

  return (
    <ControlSummary
      detail={detail === 'category'
        ? formatPatternCategory(definition.category)
        : `${footprint.width} × ${footprint.height}`}
      title={onPatternSelect
        ? (
            <PatternPicker
              patternId={selection.patternId}
              rulePolicyLabel={rulePolicyLabel}
              onSelect={onPatternSelect}
              onRulePolicyChange={onRulePolicyChange}
            />
          )
        : definition.name}
    >
      <Button
        aria-label="Browse pattern catalogue"
        icon={<BookOpen aria-hidden="true" size={14} strokeWidth={2.4} />}
        onClick={onPatternCatalogueOpen}
      >
        Browse
      </Button>
    </ControlSummary>
  );
}
