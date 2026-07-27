import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import {
  SimulationSectionView,
} from '../components/domain/simulation/SimulationSectionView';

export function VolumeSimulationSection() {
  const burstSteps = useVolumeInstrumentStore((state) => state.burstSteps);
  const isPlaying = useVolumeInstrumentStore((state) => state.isPlaying);
  const speed = useVolumeInstrumentStore((state) => state.speed);
  const burst = useVolumeInstrumentStore((state) => state.burst);
  const setBurstSteps = useVolumeInstrumentStore(
    (state) => state.setBurstSteps,
  );
  const setSpeed = useVolumeInstrumentStore((state) => state.setSpeed);
  const stepOnce = useVolumeInstrumentStore((state) => state.stepOnce);
  const togglePlaying = useVolumeInstrumentStore(
    (state) => state.togglePlaying,
  );
  return (
    <SimulationSectionView
      burstSteps={burstSteps}
      isPlaying={isPlaying}
      sectionId="volume-simulation"
      speed={speed}
      onBurst={burst}
      onBurstStepsChange={setBurstSteps}
      onSpeedChange={setSpeed}
      onStep={stepOnce}
      onTogglePlaying={togglePlaying}
    />
  );
}
