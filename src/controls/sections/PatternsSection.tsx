import { BookOpen } from 'lucide-react';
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
