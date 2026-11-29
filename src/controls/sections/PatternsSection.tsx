import { BookOpen } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { UserPatternCapturePopover } from '../components/domain/patterns/UserPatternCapturePopover';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';

type PatternsSectionProps = {
  onPatternCatalogueOpen: () => void;
};

export function PatternsSection({
  onPatternCatalogueOpen,
}: PatternsSectionProps) {
  const flatView = useInstrumentStore((state) => state.displayMode === 'flat');
  return (
    <CollapsibleSection
      sectionId="patterns"
      title="Pattern catalogue"
      controls={flatView ? [{
        id: 'add-pattern-from-selection',
        content: <UserPatternCapturePopover iconOnly />,
      }] : undefined}
      titleAction={{
        icon: BookOpen,
        iconSize: 12,
        label: 'Browse pattern catalogue',
        onClick: onPatternCatalogueOpen,
      }}
    >
      {null}
    </CollapsibleSection>
  );
}
