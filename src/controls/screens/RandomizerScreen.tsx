import { ScreenBackButton } from '../components/ScreenBackButton';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { RandomizerActionBar } from './randomizer/RandomizerActionBar';
import { RandomizerRuleSection } from './randomizer/RandomizerRuleSection';
import { RandomizerSeedSection } from './randomizer/RandomizerSeedSection';
import { RandomizerVisualSection } from './randomizer/RandomizerVisualSection';
import './RandomizerScreen.css';

type RandomizerScreenProps = {
  onBack: () => void;
};

export function RandomizerScreen({ onBack }: RandomizerScreenProps) {
  const contentRef = useClosedPanelScrollMemory('randomizer');

  return (
    <div className="panel-screen randomizer-screen">
      <div className="panel-screen-header randomizer-screen-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title">
            <span>Randomizer</span>
          </div>
        </div>
      </div>

      <div
        className="panel-screen-content randomizer-screen-content"
        ref={contentRef}
      >
        <RandomizerActionBar />
        <RandomizerRuleSection />
        <RandomizerVisualSection />
        <RandomizerSeedSection />
      </div>
    </div>
  );
}
