import { BookOpen } from 'lucide-react';
import {
  getFixedPatternFootprint,
  type FixedPatternSelection,
} from '../../../../simulation/patterns/fixedPattern';
import { getPatternDefinition } from '../../../../simulation/patterns/patternCatalog';
import { ControlSummary } from '../../layout/ControlSummary';
import { Button } from '../../ui/Button';

export function FixedPatternSummary({
  onPatternCatalogueOpen,
  selection,
}: {
  onPatternCatalogueOpen: () => void;
  selection: FixedPatternSelection;
}) {
  const definition = getPatternDefinition(selection.patternId);
  const footprint = getFixedPatternFootprint(selection);

  return (
    <ControlSummary
      detail={`${footprint.width} × ${footprint.height}`}
      title={definition.name}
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
