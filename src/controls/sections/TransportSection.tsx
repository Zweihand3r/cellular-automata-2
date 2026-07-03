import { Gauge, Pause, Play, StepForward } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';

export function TransportSection() {
  const isPlaying = useInstrumentStore((state) => state.isPlaying);
  const speed = useInstrumentStore((state) => state.speed);
  const burstSteps = useInstrumentStore((state) => state.burstSteps);
  const togglePlaying = useInstrumentStore((state) => state.togglePlaying);
  const stepOnce = useInstrumentStore((state) => state.stepOnce);
  const burst = useInstrumentStore((state) => state.burst);
  const setBurstSteps = useInstrumentStore((state) => state.setBurstSteps);
  const setSpeed = useInstrumentStore((state) => state.setSpeed);
  const PlayStateIcon = isPlaying ? Pause : Play;

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: PlayStateIcon,
          id: 'transport-play',
          label: isPlaying ? 'Pause simulation' : 'Play simulation',
          onClick: togglePlaying,
        },
        {
          hidden: isPlaying,
          icon: StepForward,
          id: 'transport-step',
          label: 'Next step',
          onClick: stepOnce,
        },
      ]}
      icon={Gauge}
      sectionId="transport"
      title="Transport"
    >
      {!isPlaying && (
        <label className="burst-row">
          <span>Burst</span>
          <input
            className="visual-number-input"
            type="number"
            min="1"
            max="500"
            step="1"
            value={burstSteps}
            onChange={(event) => setBurstSteps(Number(event.currentTarget.value))}
          />
          <Button onClick={burst}>
            Run
          </Button>
        </label>
      )}

      <label className="control-row">
        <span>Speed</span>
        <input
          type="range"
          min="1"
          max="60"
          value={speed}
          onChange={(event) => setSpeed(Number(event.currentTarget.value))}
        />
        <output>{speed} steps/s</output>
      </label>
    </CollapsibleSection>
  );
}
