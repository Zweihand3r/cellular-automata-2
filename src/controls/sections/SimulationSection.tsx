import { Pause, Play, StepForward } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { ControlRow } from '../components/ControlRow';
import { NumericInput } from '../components/NumericInput';
import { Slider } from '../components/Slider';
import './SimulationSection.css';

export function SimulationSection() {
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const seedDesignerPreviewActive = useInstrumentStore((state) => state.seedDesignerPreviewActive);
  const speed = useInstrumentStore((state) => state.speed);
  const burstSteps = useInstrumentStore((state) => state.burstSteps);
  const togglePlaying = useInstrumentStore((state) => state.togglePlaying);
  const stepOnce = useInstrumentStore((state) => state.stepOnce);
  const burst = useInstrumentStore((state) => state.burst);
  const setBurstSteps = useInstrumentStore((state) => state.setBurstSteps);
  const setSpeed = useInstrumentStore((state) => state.setSpeed);
  const PlayStateIcon = isPlaying ? Pause : Play;
  const canStepManually = !isPlaying && !seedDesignerPreviewActive;

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: PlayStateIcon,
          id: 'simulation-play',
          label: isPlaying ? 'Pause simulation' : 'Play simulation',
          disabled: seedDesignerPreviewActive,
          onClick: togglePlaying,
        },
        {
          icon: StepForward,
          id: 'simulation-step',
          label: 'Next step',
          disabled: !canStepManually,
          onClick: stepOnce,
        },
      ]}
      sectionId="simulation"
      title="Simulation"
    >
      <div className="simulation-actions">
        <Button
          icon={<PlayStateIcon size={16} strokeWidth={2.4} />}
          disabled={seedDesignerPreviewActive}
          variant="primary"
          onClick={togglePlaying}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Button
          icon={<StepForward size={16} strokeWidth={2.4} />}
          disabled={!canStepManually}
          onClick={stepOnce}
        >
          Step
        </Button>
      </div>

      <div
        aria-disabled={!canStepManually}
        className={`burst-row${canStepManually ? '' : ' is-disabled'}`}
      >
        <span>Burst</span>
        <NumericInput
          aria-label="Burst steps"
          disabled={!canStepManually}
          min={1}
          max={500}
          value={burstSteps}
          onChange={setBurstSteps}
        />
        <Button disabled={!canStepManually} onClick={burst}>
          Run
        </Button>
      </div>

      <ControlRow as="label">
        <span>Speed</span>
        <Slider
          min="1"
          max="60"
          value={speed}
          onChange={(event) => setSpeed(Number(event.currentTarget.value))}
        />
        <output>{speed} steps/s</output>
      </ControlRow>
    </CollapsibleSection>
  );
}
