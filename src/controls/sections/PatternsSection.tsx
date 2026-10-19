import { BookOpen } from 'lucide-react';
import { UserPatternCapturePopover } from '../components/domain/patterns/UserPatternCapturePopover';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';

type PatternsSectionProps = {
  onPatternCatalogueOpen: () => void;
};

export function PatternsSection({
  onPatternCatalogueOpen,
}: PatternsSectionProps) {
  return (
    <CollapsibleSection
      sectionId="patterns"
      title="Pattern Catalog"
      controls={[{
        id: 'add-pattern-from-selection',
        content: <UserPatternCapturePopover iconOnly />,
      }]}
      titleAction={{
        icon: BookOpen,
        iconSize: 12,
        label: 'Browse pattern catalog',
        onClick: onPatternCatalogueOpen,
      }}
    >
      {null}
    </CollapsibleSection>
  );
}
