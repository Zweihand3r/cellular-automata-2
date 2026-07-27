import { Pause, Play, StepForward } from 'lucide-react';
import {
  MAX_BURST_STEPS,
  MIN_BURST_STEPS,
} from '../../../../constants/defaults';
import type { ControlSectionId } from '../../../../state/useUiStore';
import { Button } from '../../ui/Button';
import { CollapsibleSection } from '../../layout/CollapsibleSection';
import { ControlRow } from '../../layout/ControlRow';
import { NumericInput } from '../../ui/NumericInput';
import { Slider } from '../../ui/Slider';
import './SimulationSectionView.css';

export function SimulationSectionView({
  burstSteps,
  controlsDisabled = false,
  isPlaying,
  sectionId,
  speed,
  onBurst,
  onBurstStepsChange,
  onSpeedChange,
  onStep,
  onTogglePlaying,
}: {
  burstSteps: number;
  controlsDisabled?: boolean;
  isPlaying: boolean;
  sectionId: ControlSectionId;
  speed: number;
  onBurst: () => void;
  onBurstStepsChange: (steps: number) => void;
  onSpeedChange: (speed: number) => void;
  onStep: () => void;
  onTogglePlaying: () => void;
}) {
  const PlayStateIcon = isPlaying ? Pause : Play;
  const canStepManually = !isPlaying && !controlsDisabled;

  return (
    <CollapsibleSection
      buttons={[
        {
          disabled: controlsDisabled,
          icon: PlayStateIcon,
          id: 'simulation-play',
          label: isPlaying ? 'Pause simulation' : 'Play simulation',
          onClick: onTogglePlaying,
        },
        {
          disabled: !canStepManually,
          icon: StepForward,
          id: 'simulation-step',
          label: 'Next step',
          onClick: onStep,
        },
      ]}
      sectionId={sectionId}
      title="Simulation"
    >
      <div className="simulation-actions">
        <Button
          disabled={controlsDisabled}
          icon={<PlayStateIcon size={16} strokeWidth={2.4} />}
          variant="primary"
          onClick={onTogglePlaying}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Button
          disabled={!canStepManually}
          icon={<StepForward size={16} strokeWidth={2.4} />}
          onClick={onStep}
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
          min={MIN_BURST_STEPS}
          max={MAX_BURST_STEPS}
          value={burstSteps}
          onChange={onBurstStepsChange}
        />
        <Button disabled={!canStepManually} onClick={onBurst}>
          Run
        </Button>
      </div>

      <ControlRow as="label">
        <span>Speed</span>
        <Slider
          min="1"
          max="60"
          value={speed}
          onChange={(event) =>
            onSpeedChange(Number(event.currentTarget.value))}
        />
        <output>{speed} steps/s</output>
      </ControlRow>
    </CollapsibleSection>
  );
}
