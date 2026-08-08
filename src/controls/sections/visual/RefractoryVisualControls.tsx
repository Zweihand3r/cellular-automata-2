import { REFRACTORY_GRADIENT_ARCHETYPES } from '../../../constants/visualPresets';
import { getRefractoryStateCount } from '../../../simulation/rules/ruleStateCount';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';
import { ColorPicker } from '../../components/ui/color-picker/ColorPicker';
import { RuleStateCountControl } from '../../components/domain/rules/RuleStateCountControl';
import { CompactGradientSummary } from './CompactGradientSummary';
import { GradientStopEditor } from './GradientStopEditor';
import { VisualRandomizerControls } from './VisualRandomizerControls';

export type RefractoryVisualControlsProps = {
  onCustomizeOpen?: () => void;
  variant?: 'compact' | 'editor';
};

export function RefractoryVisualControls({
  onCustomizeOpen,
  variant = 'editor',
}: RefractoryVisualControlsProps) {
  const stateCount = useInstrumentStore((state) => state.rule.stateCount);
  const aliveColor = useInstrumentStore(
    (state) => state.refractoryAliveColor,
  );
  const stops = useInstrumentStore(
    (state) => state.refractoryGradientStops,
  );
  const addStop = useInstrumentStore(
    (state) => state.addRefractoryGradientStop,
  );
  const applyDistributionPreset = useInstrumentStore(
    (state) => state.applyRefractoryGradientDistributionPreset,
  );
  const removeStop = useInstrumentStore(
    (state) => state.removeRefractoryGradientStop,
  );
  const setAliveColor = useInstrumentStore(
    (state) => state.setRefractoryAliveColor,
  );
  const updateStop = useInstrumentStore(
    (state) => state.updateRefractoryGradientStop,
  );
  const selectedArchetype = useRandomizerStore(
    (state) => state.archetypes.refractoryGradient,
  );
  const randomizeGradient = useRandomizerStore(
    (state) => state.randomizeRefractoryGradient,
  );
  const randomizeStopColors = useRandomizerStore(
    (state) => state.randomizeRefractoryGradientStopColors,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const refractoryStateCount = getRefractoryStateCount(stateCount);

  return (
    <>
      <VisualRandomizerControls
        ariaLabel="Refractory randomizer archetype"
        buttonLabel="Generate refractory visual"
        options={REFRACTORY_GRADIENT_ARCHETYPES}
        value={selectedArchetype}
        onChange={(value) => (
          setRandomizerArchetype('refractoryGradient', value)
        )}
        onRandomize={randomizeGradient}
      />

      <ControlFieldRow label="Alive color">
        <ColorPicker
          aria-label="Refractory alive color"
          value={aliveColor}
          onChange={setAliveColor}
        />
      </ControlFieldRow>

      {variant === 'compact' ? (
        <>
          <CompactGradientSummary
            detail={formatRefractorySummary(stateCount, stops.length)}
            stops={stops}
            title="Refractory gradient"
            onCustomize={onCustomizeOpen}
          />
          {refractoryStateCount === 0 && <RefractoryUnavailableNote />}
        </>
      ) : (
        <>
          {refractoryStateCount === 0 && <RefractoryUnavailableNote />}

          <RuleStateCountControl />

          <GradientStopEditor
            addStop={addStop}
            applyTimingPreset={applyDistributionPreset}
            colorRandomizeLabel="Reroll refractory stop colors"
            positionPresetLabel="Distribution"
            randomizeStopColors={randomizeStopColors}
            removeStop={removeStop}
            stops={stops}
            title="Refractory stops"
            updateStop={updateStop}
          />
        </>
      )}
    </>
  );
}

function RefractoryUnavailableNote() {
  return (
    <ControlOverrideNote>
      This gradient becomes visible with C3+.
    </ControlOverrideNote>
  );
}

function formatRefractorySummary(stateCount: number, stopCount: number) {
  const refractoryStateCount = getRefractoryStateCount(stateCount);

  if (refractoryStateCount === 0) {
    return `C${stateCount} · no refractory states`;
  }

  return `C${stateCount} · ${refractoryStateCount} ${
    refractoryStateCount === 1 ? 'state' : 'states'
  } · ${stopCount} stops`;
}
