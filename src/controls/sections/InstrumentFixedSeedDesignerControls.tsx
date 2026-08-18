import {
  applyPatternTransformOperation,
  getFixedPatternFootprint,
  type PatternTransformOperation,
} from '../../simulation/patterns/fixedPattern';
import { patternHasRefractoryStates } from '../../simulation/patterns/patternCatalog';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { FixedPatternSummary } from '../components/domain/patterns/FixedPatternSummary';
import { PatternPlacementControls } from '../components/domain/patterns/PatternPlacementControls';
import { PatternTransformControls } from '../components/domain/patterns/PatternTransformControls';
import { PatternRulePolicySwitch } from '../components/domain/patterns/PatternRulePolicySwitch';
import { RecentPatternGrid } from '../components/domain/patterns/RecentPatternGrid';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../components/ui/ButtonGroup';
import './InstrumentFixedSeedControls.css';

export function InstrumentFixedSeedDesignerControls({
  onPatternCatalogueOpen,
}: {
  onPatternCatalogueOpen: () => void;
}) {
  const settings = useInstrumentStore((state) => state.fixedSeedPattern);
  const previewInspectionMode = useInstrumentStore(
    (state) => state.seedPreviewInspectionMode,
  );
  const gridMetrics = useInstrumentStore((state) => state.gridMetrics);
  const setFixedSeedPatternPreview = useInstrumentStore(
    (state) => state.setFixedSeedPatternPreview,
  );
  const selectFixedSeedPatternPreview = useInstrumentStore(
    (state) => state.selectFixedSeedPatternPreview,
  );
  const setSeedPreviewInspectionMode = useInstrumentStore(
    (state) => state.setSeedPreviewInspectionMode,
  );
  const hasRefractoryStates = patternHasRefractoryStates(
    settings.patternId,
  );
  const footprint = getFixedPatternFootprint(settings);
  const transformPattern = (operation: PatternTransformOperation) => {
    setFixedSeedPatternPreview({
      ...settings,
      transform: applyPatternTransformOperation(
        settings.transform,
        operation,
      ),
    });
  };

  return (
    <div className="instrument-fixed-seed-controls">
      <FixedPatternSummary
        selection={settings}
        onPatternCatalogueOpen={onPatternCatalogueOpen}
      />

      <PatternRulePolicySwitch />

      <ControlFieldRow label="Transform">
        <PatternTransformControls
          transform={settings.transform}
          onTransform={transformPattern}
        />
      </ControlFieldRow>

      <RecentPatternGrid
        onSelect={(patternId) => {
          if (patternId !== settings.patternId) {
            selectFixedSeedPatternPreview(patternId);
          }
        }}
      />

      <PatternPlacementControls
        dimensions={{
          height: gridMetrics.rows,
          width: gridMetrics.columns,
        }}
        footprint={footprint}
        placement={settings.placement}
        onChange={(placement) => setFixedSeedPatternPreview({
          ...settings,
          placement,
        })}
      />

      {hasRefractoryStates && (
        <ControlFieldRow label="Preview">
          <ButtonGroup
            ariaLabel="Fixed pattern preview mode"
            sizing="content"
          >
            <ButtonGroupToggle
              pressed={previewInspectionMode === 'age'}
              onToggle={() => setSeedPreviewInspectionMode('age')}
            >
              Age
            </ButtonGroupToggle>
            <ButtonGroupToggle
              pressed={previewInspectionMode === 'refractory'}
              onToggle={() => setSeedPreviewInspectionMode('refractory')}
            >
              Refractory
            </ButtonGroupToggle>
          </ButtonGroup>
        </ControlFieldRow>
      )}
    </div>
  );
}
