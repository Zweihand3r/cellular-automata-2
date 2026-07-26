import type { ReactNode, RefCallback, UIEventHandler } from 'react';
import { MOORE8_RULE_PRESETS } from '../../constants/rulePresets';
import { formatRule, matchesRule } from '../../simulation/rules/moore8Rule';
import {
  selectIndexedLineageEncodingActive,
  useInstrumentStore,
} from '../../state/useInstrumentStore';
import type { ControlSectionId } from '../../state/useUiStore';
import { CollapseSectionsButton } from '../components/CollapseSectionsButton';
import { PanelScreen, PanelScreenContent } from '../components/PanelScreen';
import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { DrawSection } from '../sections/DrawSection';
import { GridSection } from '../sections/GridSection';
import { LineagesSection } from '../sections/LineagesSection';
import { PlanetSection } from '../sections/PlanetSection';
import { RandomizerSection } from '../sections/RandomizerSection';
import { RuleSection } from '../sections/RuleSection';
import { SeedSection } from '../sections/SeedSection';
import { SettingsSection } from '../sections/SettingsSection';
import { SimulationSection } from '../sections/SimulationSection';
import { SnapshotsSection } from '../sections/SnapshotsSection';
import { VisualSection } from '../sections/VisualSection';
import './HomeScreen.css';

const homeSectionIds: ControlSectionId[] = [
  'simulation',
  'randomizer',
  'grid',
  'planet',
  'rule',
  'seed',
  'visual',
  'lineages',
  'draw',
  'snapshots',
  'settings',
];

export type HomeScreenProps = {
  scrollbar: ReactNode;
  scrollRef: RefCallback<HTMLDivElement>;
  onBrushDesignerOpen: () => void;
  onContentScroll: UIEventHandler<HTMLDivElement>;
  onControlsOpen: () => void;
  onRandomizerOpen: () => void;
  onRuleConfigOpen: () => void;
  onSeedDesignerOpen: () => void;
  onSnapshotsOpen: () => void;
  onVisualCustomizationOpen: () => void;
};

export function HomeScreen({
  scrollbar,
  scrollRef,
  onBrushDesignerOpen,
  onContentScroll,
  onControlsOpen,
  onRandomizerOpen,
  onRuleConfigOpen,
  onSeedDesignerOpen,
  onSnapshotsOpen,
  onVisualCustomizationOpen,
}: HomeScreenProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const indexedLineageEncodingActive = useInstrumentStore(
    selectIndexedLineageEncodingActive,
  );
  const matchingPreset = MOORE8_RULE_PRESETS.find((preset) => matchesRule(rule, preset));
  const ruleName = matchingPreset?.name ?? rule.name;
  const ruleSummary = formatRule(rule);

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={(
          <CollapseSectionsButton sectionIds={homeSectionIds} />
        )}
        title="Controls"
      />

      <PanelScreenContent
        className="home-panel-content"
        ref={scrollRef}
        onScroll={onContentScroll}
      >
        <SimulationSection />

        <RandomizerSection onRandomizerOpen={onRandomizerOpen} />

        {displayMode === 'planet' ? <PlanetSection /> : <GridSection />}

        <RuleSection
          onRuleConfigOpen={onRuleConfigOpen}
          ruleName={ruleName}
          ruleSummary={ruleSummary}
        />

        <SeedSection
          onSeedDesignerOpen={onSeedDesignerOpen}
        />

        <VisualSection
          onVisualCustomizationOpen={onVisualCustomizationOpen}
        />

        {displayMode === 'flat' && indexedLineageEncodingActive && (
          <LineagesSection />
        )}

        {displayMode === 'flat' && (
          <DrawSection
            onBrushDesignerOpen={onBrushDesignerOpen}
          />
        )}

        <SnapshotsSection onSnapshotsOpen={onSnapshotsOpen} />

        <SettingsSection
          onControlsOpen={onControlsOpen}
        />
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
