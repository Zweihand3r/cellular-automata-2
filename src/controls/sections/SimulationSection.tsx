import { useInstrumentStore } from '../../state/useInstrumentStore';
import {
  SimulationSectionView,
} from '../components/domain/simulation/SimulationSectionView';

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
  return (
    <SimulationSectionView
      burstSteps={burstSteps}
      controlsDisabled={seedDesignerPreviewActive}
      isPlaying={isPlaying}
      sectionId="simulation"
      speed={speed}
      onBurst={burst}
      onBurstStepsChange={setBurstSteps}
      onSpeedChange={setSpeed}
      onStep={stepOnce}
      onTogglePlaying={togglePlaying}
    />
  );
}
