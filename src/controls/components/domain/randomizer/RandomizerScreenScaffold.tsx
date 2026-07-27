import type { ReactNode } from 'react';
import type { ControlSectionId } from '../../../../state/useUiStore';
import { usePanelScreenScroll } from '../../../hooks/usePanelScreenScroll';
import { CollapseSectionsButton } from '../../layout/CollapseSectionsButton';
import {
  PanelScreen,
  PanelScreenContent,
} from '../../layout/PanelScreen';
import { PanelScreenHeader } from '../../layout/PanelScreenHeader';
import './RandomizerScreenScaffold.css';

export function RandomizerScreenScaffold({
  children,
  onBack,
  sectionIds,
}: {
  children: ReactNode;
  onBack: () => void;
  sectionIds: ControlSectionId[];
}) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'randomizer',
  });

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={<CollapseSectionsButton sectionIds={sectionIds} />}
        title="Randomizer"
        onBack={onBack}
      />

      <PanelScreenContent
        className="randomizer-screen-scaffold-content"
        ref={contentRef}
      >
        {children}
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
