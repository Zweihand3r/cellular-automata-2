import { REFRACTORY_LAYER_RANDOMIZER_STYLES } from '../../../visual/visualLayerRandomizerContract';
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
  showAliveColor?: boolean;
  variant?: 'compact' | 'editor';
};

export function RefractoryVisualControls({
  onCustomizeOpen,
  showAliveColor = true,
  variant = 'editor',
}: RefractoryVisualControlsProps) {
  const stateCount = useInstrumentStore((state) => state.rule.stateCount);
  const aliveColor = useInstrumentStore((state) => state.monoColor);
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
  const setAliveColor = useInstrumentStore((state) => state.setMonoColor);
  const updateStop = useInstrumentStore(
    (state) => state.updateRefractoryGradientStop,
  );
  const updateStops = useInstrumentStore(
    (state) => state.updateRefractoryGradientStops,
  );
  const selectedStyle = useRandomizerStore(
    (state) => state.strategies.refractoryGradient,
  );
  const randomizeGradient = useRandomizerStore(
    (state) => state.randomizeRefractoryGradient,
  );
  const randomizeStopColors = useRandomizerStore(
    (state) => state.randomizeRefractoryGradientStopColors,
  );
  const useVisualColors = useRandomizerStore(
    (state) => state.visualLayerColorLinks.refractory,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const setVisualLayerColorLinked = useRandomizerStore(
    (state) => state.setVisualLayerColorLinked,
  );
  const refractoryStateCount = getRefractoryStateCount(stateCount);

  return (
    <>
      <VisualRandomizerControls
        ariaLabel="Refractory randomizer style"
        buttonLabel="Generate refractory visual"
        layerName="Refractory"
        options={REFRACTORY_LAYER_RANDOMIZER_STYLES}
        useVisualColors={useVisualColors}
        value={selectedStyle}
        onChange={(value) => (
          setRandomizerStrategy('refractoryGradient', value)
        )}
        onRandomize={randomizeGradient}
        onUseVisualColorsChange={(linked) => (
          setVisualLayerColorLinked('refractory', linked)
        )}
      />

      {showAliveColor && (
        <ControlFieldRow label="Alive color">
          <ColorPicker
            aria-label="Refractory alive color"
            value={aliveColor}
            onChange={setAliveColor}
          />
        </ControlFieldRow>
      )}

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
            gradientAriaLabel="Refractory gradient"
            randomizeStopColors={randomizeStopColors}
            removeStop={removeStop}
            stops={stops}
            title="Gradient stops"
            updateStop={updateStop}
            updateStops={updateStops}
          />
        </>
      )}
    </>
  );
}

function RefractoryUnavailableNote() {
  return (
    <ControlOverrideNote>
      C2 has no refractory states. This gradient is retained and becomes
      visible with C3+.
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
