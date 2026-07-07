import { Gauge, Pause, Play, StepForward } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { NumericInput } from '../components/NumericInput';

export function TransportSection() {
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

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: PlayStateIcon,
          id: 'transport-play',
          label: isPlaying ? 'Pause simulation' : 'Play simulation',
          disabled: seedDesignerPreviewActive,
          onClick: togglePlaying,
        },
        {
          hidden: isPlaying,
          icon: StepForward,
          id: 'transport-step',
          label: 'Next step',
          disabled: seedDesignerPreviewActive,
          onClick: stepOnce,
        },
      ]}
      icon={Gauge}
      sectionId="transport"
      title="Transport"
    >
      {!isPlaying && (
        <div className="burst-row">
          <span>Burst</span>
          <NumericInput
            aria-label="Burst steps"
            disabled={seedDesignerPreviewActive}
            min={1}
            max={500}
            value={burstSteps}
            onChange={setBurstSteps}
          />
          <Button disabled={seedDesignerPreviewActive} onClick={burst}>
            Run
          </Button>
        </div>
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
