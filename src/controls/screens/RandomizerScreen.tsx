import { ScreenBackButton } from '../components/ScreenBackButton';
import { RandomizerActionBar } from './randomizer/RandomizerActionBar';
import { RandomizerRuleSection } from './randomizer/RandomizerRuleSection';
import { RandomizerSeedSection } from './randomizer/RandomizerSeedSection';
import { RandomizerVisualSection } from './randomizer/RandomizerVisualSection';
import './RandomizerScreen.css';

type RandomizerScreenProps = {
  onBack: () => void;
};

export function RandomizerScreen({ onBack }: RandomizerScreenProps) {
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

      <div className="panel-screen-content randomizer-screen-content">
        <RandomizerActionBar />
        <RandomizerRuleSection />
        <RandomizerVisualSection />
        <RandomizerSeedSection />
      </div>
    </div>
  );
}
