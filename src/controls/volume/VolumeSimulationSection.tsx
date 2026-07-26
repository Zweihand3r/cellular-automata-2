import { Grid2x2X, Pause, Play, StepForward } from 'lucide-react';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { ControlRow } from '../components/ControlRow';
import { Slider } from '../components/Slider';

export function VolumeSimulationSection() {
  const isPlaying = useVolumeInstrumentStore((state) => state.isPlaying);
  const speed = useVolumeInstrumentStore((state) => state.speed);
  const clearVolume = useVolumeInstrumentStore((state) => state.clearVolume);
  const setSpeed = useVolumeInstrumentStore((state) => state.setSpeed);
  const stepOnce = useVolumeInstrumentStore((state) => state.stepOnce);
  const togglePlaying = useVolumeInstrumentStore(
    (state) => state.togglePlaying,
  );
  const PlayStateIcon = isPlaying ? Pause : Play;

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: PlayStateIcon,
          label: isPlaying ? 'Pause volume simulation' : 'Play volume simulation',
          onClick: togglePlaying,
        },
        {
          disabled: isPlaying,
          icon: StepForward,
          label: 'Advance volume by one step',
          onClick: stepOnce,
        },
      ]}
      sectionId="volume-simulation"
      title="Simulation"
    >
      <div className="volume-action-row">
        <Button
          icon={<PlayStateIcon size={16} strokeWidth={2.4} />}
          variant="primary"
          onClick={togglePlaying}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Button
          disabled={isPlaying}
          icon={<StepForward size={16} strokeWidth={2.4} />}
          onClick={stepOnce}
        >
          Step
        </Button>
        <Button
          icon={<Grid2x2X size={16} strokeWidth={2.4} />}
          onClick={clearVolume}
        >
          Clear
        </Button>
      </div>

      <ControlRow>
        <span>Speed</span>
        <Slider
          aria-label="Volume simulation speed"
          min="1"
          max="60"
          value={speed}
          valueInput={{
            ariaLabel: 'Volume steps per second',
            onChange: setSpeed,
            suffix: 'sps',
          }}
          onChange={(event) => setSpeed(Number(event.currentTarget.value))}
        />
      </ControlRow>
    </CollapsibleSection>
  );
}
