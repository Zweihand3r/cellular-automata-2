import {
  MAX_VOLUME_STATE_COUNT,
  MIN_VOLUME_STATE_COUNT,
} from '../../simulation/volume/rules/volumeRule';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { NumericInput } from '../components/ui/NumericInput';
import './VolumeRuleStateCountControl.css';

export function VolumeRuleStateCountControl() {
  const stateCount = useVolumeInstrumentStore((state) => state.stateCount);
  const setStateCount = useVolumeInstrumentStore(
    (state) => state.setStateCount,
  );

  return (
    <ControlFieldRow label="States">
      <NumericInput
        aria-label="Volume rule states"
        className="volume-rule-state-count-input"
        max={MAX_VOLUME_STATE_COUNT}
        min={MIN_VOLUME_STATE_COUNT}
        value={stateCount}
        onChange={setStateCount}
      />
    </ControlFieldRow>
  );
}
