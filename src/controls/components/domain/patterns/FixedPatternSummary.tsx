import { BookOpen } from 'lucide-react';
import type { PatternId } from '../../../../constants/patterns/patternDefinitions';
import {
  getFixedPatternFootprint,
  type FixedPatternSelection,
  type PatternTransformOperation,
} from '../../../../simulation/patterns/fixedPattern';
import { getPatternDefinition } from '../../../../simulation/patterns/patternCatalog';
import type { PatternRulePolicy } from '../../../../state/usePatternCatalogueStore';
import { ControlSummary } from '../../layout/ControlSummary';
import { NavigationButton } from '../../ui/NavigationButton';
import { PatternPicker } from './PatternPicker';
import { PatternTransformControls } from './PatternTransformControls';
import { formatPatternCategory } from './patternPresentation';

export function FixedPatternSummary({
  detail = 'footprint',
  onPatternCatalogueOpen,
  onPatternSelect,
  onRulePolicyChange,
  onTransform,
  rulePolicyLabel,
  selection,
}: {
  detail?: 'category' | 'footprint';
  onPatternCatalogueOpen: () => void;
  onPatternSelect?: (patternId: PatternId) => void;
  onRulePolicyChange?: (policy: PatternRulePolicy) => void;
  onTransform?: (operation: PatternTransformOperation) => void;
  rulePolicyLabel?: string;
  selection: FixedPatternSelection;
}) {
  const definition = getPatternDefinition(selection.patternId);
  const summary = onTransform
    ? undefined
    : detail === 'category'
      ? formatPatternCategory(definition.category)
      : formatPatternFootprint(selection);
  const title = onPatternSelect
    ? (
        <PatternPicker
          patternId={selection.patternId}
          rulePolicyLabel={rulePolicyLabel}
          onSelect={onPatternSelect}
          onRulePolicyChange={onRulePolicyChange}
        />
      )
    : definition.name;

  return (
    <ControlSummary
      detail={onTransform
        ? (
            <PatternTransformControls
              compact
              transform={selection.transform}
              onTransform={onTransform}
            />
          )
        : summary}
      title={title}
    >
      <NavigationButton
        aria-label="Browse pattern catalogue"
        icon={<BookOpen aria-hidden="true" size={14} strokeWidth={2.4} />}
        onClick={onPatternCatalogueOpen}
      >
        Browse
      </NavigationButton>
    </ControlSummary>
  );
}

function formatPatternFootprint(selection: FixedPatternSelection) {
  const footprint = getFixedPatternFootprint(selection);

  return `${footprint.width} × ${footprint.height}`;
}
