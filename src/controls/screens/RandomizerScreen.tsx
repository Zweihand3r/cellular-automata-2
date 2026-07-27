import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { PanelScreen, PanelScreenContent } from '../components/layout/PanelScreen';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import type { ControlSectionId } from '../../state/useUiStore';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { RandomizerActionBar } from '../components/domain/randomizer/RandomizerActionBar';
import { RandomizerLineagesSection } from './randomizer/RandomizerLineagesSection';
import { RandomizerRuleSection } from './randomizer/RandomizerRuleSection';
import { RandomizerSeedSection } from './randomizer/RandomizerSeedSection';
import { RandomizerVisualSection } from './randomizer/RandomizerVisualSection';
import './RandomizerScreen.css';

type RandomizerScreenProps = {
  onBack: () => void;
};

const randomizerSectionIds: ControlSectionId[] = [
  'randomizer-rule',
  'randomizer-seed',
  'randomizer-visual',
  'randomizer-lineages',
];

export function RandomizerScreen({ onBack }: RandomizerScreenProps) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'randomizer',
  });
  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={<CollapseSectionsButton sectionIds={randomizerSectionIds} />}
        title="Randomizer"
        onBack={onBack}
      />

      <PanelScreenContent
        className="randomizer-screen-content"
        ref={contentRef}
      >
        <RandomizerActionBar />
        <RandomizerRuleSection />
        <RandomizerSeedSection />
        <RandomizerVisualSection />
        <RandomizerLineagesSection />
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
