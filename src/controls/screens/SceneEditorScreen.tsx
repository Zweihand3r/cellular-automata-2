import { selectScenePlain, useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import {
  CollapsibleSection,
  CollapsibleSectionStack,
} from '../components/layout/CollapsibleSection';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { SceneControls } from '../sections/scene/SceneControls';
import { SurfaceHeightControls } from '../sections/scene/SurfaceHeightControls';
import { RANDOMIZER_LOCK_LABELS } from '../components/domain/randomizer/randomizerLockLabels';
import './SceneEditorScreen.css';

type SceneEditorScreenProps = {
  onBack: () => void;
};

export function SceneEditorScreen({ onBack }: SceneEditorScreenProps) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'scene-editor',
  });
  const plain = useInstrumentStore(selectScenePlain);
  const heightsLocked = useRandomizerStore(
    (state) => state.locks.surfaceHeights,
  );
  const toggleRandomizerLock = useRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );

  return (
    <PanelScreen className="scene-editor-screen">
      <PanelScreenHeader
        actions={plain ? undefined : [
          <CollapseSectionsButton key="collapse" sectionIds={['scene-heights']} />,
        ]}
        title="Scene editor"
        onBack={onBack}
      />

      <PanelScreenContent className="scene-editor-content" ref={contentRef}>
        <PanelScreenInset className="scene-editor-base-controls">
          <SceneControls />
        </PanelScreenInset>

        {!plain && (
          <CollapsibleSectionStack className="scene-editor-sections">
            <CollapsibleSection
              lock={{
                isLocked: heightsLocked,
                label: RANDOMIZER_LOCK_LABELS.surfaceHeights,
                onToggle: () => toggleRandomizerLock('surfaceHeights'),
              }}
              sectionId="scene-heights"
              title="Heights"
            >
              <SurfaceHeightControls />
            </CollapsibleSection>
          </CollapsibleSectionStack>
        )}
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
