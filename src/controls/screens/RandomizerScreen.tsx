import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { PanelScreen, PanelScreenContent } from '../components/PanelScreen';
import { CollapseSectionsButton } from '../components/CollapseSectionsButton';
import type { ControlSectionId } from '../../state/useUiStore';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import { RandomizerActionBar } from '../components/RandomizerActionBar';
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
  const scrollMemoryRef = useClosedPanelScrollMemory('randomizer');
  const { scrollbar, setScrollElement: contentRef } =
    useOverlayScrollbar<HTMLDivElement>(scrollMemoryRef);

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
