import { BookOpen } from 'lucide-react';
import type { PatternId } from '../../../../constants/patterns/patternDefinitions';
import {
  getFixedPatternFootprint,
  type FixedPatternSelection,
} from '../../../../simulation/patterns/fixedPattern';
import { getPatternDefinition } from '../../../../simulation/patterns/patternCatalog';
import { ControlSummary } from '../../layout/ControlSummary';
import { Button } from '../../ui/Button';
import { PatternPicker } from './PatternPicker';

export function FixedPatternSummary({
  onPatternCatalogueOpen,
  onPatternSelect,
  selection,
}: {
  onPatternCatalogueOpen: () => void;
  onPatternSelect?: (patternId: PatternId) => void;
  selection: FixedPatternSelection;
}) {
  const definition = getPatternDefinition(selection.patternId);
  const footprint = getFixedPatternFootprint(selection);

  return (
    <ControlSummary
      detail={`${footprint.width} × ${footprint.height}`}
      title={onPatternSelect
        ? (
            <PatternPicker
              patternId={selection.patternId}
              onSelect={onPatternSelect}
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
