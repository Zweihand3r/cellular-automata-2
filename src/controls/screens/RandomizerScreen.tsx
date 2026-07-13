import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { CollapseSectionsButton } from '../components/CollapseSectionsButton';
import type { ControlSectionId } from '../../state/useUiStore';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import { RandomizerActionBar } from './randomizer/RandomizerActionBar';
import { RandomizerRuleSection } from './randomizer/RandomizerRuleSection';
import { RandomizerSeedSection } from './randomizer/RandomizerSeedSection';
import { RandomizerVisualSection } from './randomizer/RandomizerVisualSection';
import './RandomizerScreen.css';

type RandomizerScreenProps = {
  onBack: () => void;
};

const randomizerSectionIds: ControlSectionId[] = [
  'randomizer-rule',
  'randomizer-visual',
  'randomizer-seed',
];

export function RandomizerScreen({ onBack }: RandomizerScreenProps) {
  const scrollMemoryRef = useClosedPanelScrollMemory('randomizer');
  const { scrollbar, setScrollElement: contentRef } =
    useOverlayScrollbar<HTMLDivElement>(scrollMemoryRef);

  return (
    <div className="panel-screen randomizer-screen overlay-scrollbar-host">
      <PanelScreenHeader
        actions={<CollapseSectionsButton sectionIds={randomizerSectionIds} />}
        className="randomizer-screen-header"
        title="Randomizer"
        onBack={onBack}
      />

      <div
        className="panel-screen-content randomizer-screen-content"
        ref={contentRef}
      >
        <RandomizerActionBar />
        <RandomizerRuleSection />
        <RandomizerVisualSection />
        <RandomizerSeedSection />
      </div>
      {scrollbar}
    </div>
  );
}
