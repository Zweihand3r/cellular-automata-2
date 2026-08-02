import {
  getVolumeRefractoryStateCount,
  MAX_VOLUME_STATE_COUNT,
  MIN_VOLUME_STATE_COUNT,
} from '../../simulation/volume/rules/volumeRule';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlSummary } from '../components/layout/ControlSummary';
import { NumericInput } from '../components/ui/NumericInput';
import './VolumeRuleStateCountControl.css';

export function VolumeRuleStateCountControl({
  context = 'rule',
}: {
  context?: 'rule' | 'visual';
}) {
  const stateCount = useVolumeInstrumentStore((state) => state.stateCount);
  const setStateCount = useVolumeInstrumentStore(
    (state) => state.setStateCount,
  );
  const isVisualContext = context === 'visual';
  const input = (
    <NumericInput
      aria-label="Volume rule states"
      className="volume-rule-state-count-input"
      max={MAX_VOLUME_STATE_COUNT}
      min={MIN_VOLUME_STATE_COUNT}
      value={stateCount}
      onChange={setStateCount}
    />
  );

  if (isVisualContext) {
    return (
      <ControlSummary
        detail={formatRefractoryStateCount(stateCount)}
        title="Rule states"
      >
        {input}
      </ControlSummary>
    );
  }

  return (
    <ControlFieldRow label="States">{input}</ControlFieldRow>
  );
}

function formatRefractoryStateCount(stateCount: number) {
  const refractoryStateCount = getVolumeRefractoryStateCount(stateCount);

  return `C${stateCount} \u00b7 ${refractoryStateCount} refractory ${
    refractoryStateCount === 1 ? 'state' : 'states'
  }`;
}
