import type { ControlSectionId } from '../../state/useUiStore';
import { RandomizerActionBar } from '../components/domain/randomizer/RandomizerActionBar';
import { RandomizerScreenScaffold } from '../components/domain/randomizer/RandomizerScreenScaffold';
import { RandomizerLineagesSection } from './randomizer/RandomizerLineagesSection';
import { RandomizerRegionsSection } from './randomizer/RandomizerRegionsSection';
import { RandomizerRuleSection } from './randomizer/RandomizerRuleSection';
import { RandomizerSeedSection } from './randomizer/RandomizerSeedSection';
import { RandomizerVisualSection } from './randomizer/RandomizerVisualSection';

type RandomizerScreenProps = {
  onBack: () => void;
};

const randomizerSectionIds: ControlSectionId[] = [
  'randomizer-rule',
  'randomizer-seed',
  'randomizer-visual',
  'randomizer-regions',
  'randomizer-lineages',
];

export function RandomizerScreen({ onBack }: RandomizerScreenProps) {
  return (
    <RandomizerScreenScaffold
      actionBar={<RandomizerActionBar />}
      onBack={onBack}
      sectionIds={randomizerSectionIds}
    >
      <RandomizerRuleSection />
      <RandomizerSeedSection />
      <RandomizerVisualSection />
      <RandomizerRegionsSection />
      <RandomizerLineagesSection />
    </RandomizerScreenScaffold>
  );
}
