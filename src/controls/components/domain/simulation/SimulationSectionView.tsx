import { Gauge, Pause, Play, StepForward } from 'lucide-react';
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
import { ToolbarSliderPopover } from '../../ui/ToolbarSliderPopover';
import './SimulationSectionView.css';

const MIN_SPEED_STEPS_PER_SECOND = 1;
const MAX_SPEED_STEPS_PER_SECOND = 60;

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
      controls={[
        {
          id: 'simulation-speed',
          visibility: 'collapsed',
          content: (
            <ToolbarSliderPopover
              ariaValueText={`${speed} steps per second`}
              icon={Gauge}
              label={`Adjust simulation speed, ${speed} steps per second`}
              max={MAX_SPEED_STEPS_PER_SECOND}
              min={MIN_SPEED_STEPS_PER_SECOND}
              output={`${speed} steps/s`}
              popoverLabel="Simulation speed"
              value={speed}
              onChange={onSpeedChange}
            />
          ),
        },
        {
          disabled: controlsDisabled,
          icon: PlayStateIcon,
          id: 'simulation-play',
          label: isPlaying ? 'Pause simulation' : 'Play simulation',
          visibility: 'collapsed',
          onClick: onTogglePlaying,
        },
        {
          disabled: !canStepManually,
          icon: StepForward,
          id: 'simulation-step',
          label: 'Next step',
          visibility: 'collapsed',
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
          min={MIN_SPEED_STEPS_PER_SECOND}
          max={MAX_SPEED_STEPS_PER_SECOND}
          value={speed}
          onChange={(event) =>
            onSpeedChange(Number(event.currentTarget.value))}
        />
        <output>{speed} steps/s</output>
      </ControlRow>
    </CollapsibleSection>
  );
}
