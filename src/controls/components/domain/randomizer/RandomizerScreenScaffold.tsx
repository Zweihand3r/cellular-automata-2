import type { ReactNode } from 'react';
import type { ControlSectionId } from '../../../../state/useUiStore';
import { usePanelScreenScroll } from '../../../hooks/usePanelScreenScroll';
import { CollapseSectionsButton } from '../../layout/CollapseSectionsButton';
import { CollapsibleSectionStack } from '../../layout/CollapsibleSection';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../../layout/PanelScreen';
import { PanelScreenHeader } from '../../layout/PanelScreenHeader';
import './RandomizerScreenScaffold.css';

export function RandomizerScreenScaffold({
  actionBar,
  children,
  onBack,
  sectionIds,
}: {
  actionBar: ReactNode;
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
        <PanelScreenInset>
          {actionBar}
        </PanelScreenInset>
        <CollapsibleSectionStack>
          {children}
        </CollapsibleSectionStack>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
