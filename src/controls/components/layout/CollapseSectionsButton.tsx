import { Minimize } from 'lucide-react';
import type { ControlSectionId } from '../../../state/useUiStore';
import { useUiStore } from '../../../state/useUiStore';
import { ToolbarButton } from '../ui/ToolbarButton';

type CollapseSectionsButtonProps = {
  sectionIds: ControlSectionId[];
};

export function CollapseSectionsButton({ sectionIds }: CollapseSectionsButtonProps) {
  const collapseSections = useUiStore((state) => state.collapseSections);

  return (
    <ToolbarButton
      label="Collapse all sections"
      onClick={() => collapseSections(sectionIds)}
    >
      <Minimize size={15} strokeWidth={2.35} />
    </ToolbarButton>
  );
}
