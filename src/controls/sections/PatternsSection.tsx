import { BookOpen } from 'lucide-react';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { Button } from '../components/ui/Button';

type PatternsSectionProps = {
  onPatternCatalogueOpen: () => void;
};

export function PatternsSection({
  onPatternCatalogueOpen,
}: PatternsSectionProps) {
  return (
    <CollapsibleSection sectionId="patterns" title="Patterns">
      <Button
        fullWidth
        icon={<BookOpen size={14} strokeWidth={2.4} />}
        onClick={onPatternCatalogueOpen}
      >
        Browse catalog
      </Button>
    </CollapsibleSection>
  );
}
