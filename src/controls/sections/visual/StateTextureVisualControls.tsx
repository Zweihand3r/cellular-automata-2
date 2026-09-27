import { MAX_PHASE_LENGTH_STEPS } from '../../../constants/visualPresets';
import {
  getRefractoryStateCount,
  MAX_RULE_STATE_COUNT,
  MIN_RULE_STATE_COUNT,
} from '../../../simulation/rules/ruleStateCount';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { ControlSummary } from '../../components/layout/ControlSummary';
import { ButtonGroup, ButtonGroupToggle } from '../../components/ui/ButtonGroup';
import { ColorPicker } from '../../components/ui/color-picker/ColorPicker';
import { NumericInput } from '../../components/ui/NumericInput';
import { Switch } from '../../components/ui/Switch';
import { PhaseLengthControl } from './PhaseLengthControl';
import './StateTextureVisualControls.css';

export function StateTextureVisualControls() {
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const trailOnset = useInstrumentStore((state) => state.trailOnset);
  const stateCount = useInstrumentStore((state) => state.rule.stateCount);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const setAgeLength = useInstrumentStore((state) => state.setAgeLength);
  const setAgeLoop = useInstrumentStore((state) => state.setAgeLoop);
  const setTrailLength = useInstrumentStore((state) => state.setTrailLength);
  const setTrailLoop = useInstrumentStore((state) => state.setTrailLoop);
  const setTrailOnset = useInstrumentStore((state) => state.setTrailOnset);
  const setRuleStateCount = useInstrumentStore((state) => state.setRuleStateCount);
  const refractoryStateCount = getRefractoryStateCount(stateCount);

  return (
    <div className="state-texture-visual-controls">
      <ControlOverrideNote>
        Simulation RGB is shown directly. Normal composition, cell styling,
        lineage color, Glow, and Persistence are suspended. Run{' '}
        <code>visual.output composed</code> to restore them.
      </ControlOverrideNote>

      <ControlFieldRow label="Background">
        <ColorPicker
          aria-label="Background color"
          value={backgroundColor}
          onChange={setBackgroundColor}
        />
      </ControlFieldRow>

      <section className="state-texture-visual-controls__group">
        <h3>Age</h3>
        <Switch
          ariaLabel="Age loop"
          checked={ageLoop}
          label="Loop"
          onChange={setAgeLoop}
        />
        <PhaseLengthControl
          ariaLabel="Age length"
          label="Length"
          max={MAX_PHASE_LENGTH_STEPS}
          value={ageLength}
          onChange={setAgeLength}
        />
      </section>

      <section className="state-texture-visual-controls__group">
        <h3>Trails</h3>
        <Switch
          ariaLabel="Trails loop"
          checked={trailLoop}
          label="Loop"
          onChange={setTrailLoop}
        />
        <PhaseLengthControl
          ariaLabel="Trails length"
          label="Length"
          max={MAX_PHASE_LENGTH_STEPS}
          value={trailLength}
          onChange={setTrailLength}
        />
        <ControlFieldRow label="Onset">
          <ButtonGroup ariaLabel="Trails onset" sizing="content">
            <ButtonGroupToggle
              pressed={trailOnset === 'at-death'}
              onToggle={() => setTrailOnset('at-death')}
            >
              At death
            </ButtonGroupToggle>
            <ButtonGroupToggle
              pressed={trailOnset === 'after-refractory'}
              onToggle={() => setTrailOnset('after-refractory')}
            >
              After refractory
            </ButtonGroupToggle>
          </ButtonGroup>
        </ControlFieldRow>
      </section>

      <ControlSummary
        detail={`Rule setting · C${stateCount}`}
        title="Refractory states"
      >
        <NumericInput
          aria-label="Refractory states"
          max={MAX_RULE_STATE_COUNT - MIN_RULE_STATE_COUNT}
          min={0}
          value={refractoryStateCount}
          onChange={(nextCount) => {
            setRuleStateCount(nextCount + MIN_RULE_STATE_COUNT);
          }}
        />
      </ControlSummary>
    </div>
  );
}
