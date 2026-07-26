import { useMemo } from 'react';
import { useVolumeAutomataEngine } from '../simulation/volume/engine/react/useVolumeAutomataEngine';
import type { VolumePreviewSettings } from '../simulation/volume/engine/volumeEngineTypes';
import { useVolumeInstrumentStore } from '../state/useVolumeInstrumentStore';
import './VolumeAutomataCanvas.css';

export function VolumeAutomataCanvas() {
  const autoRotate = useVolumeInstrumentStore((state) => state.autoRotate);
  const backgroundColor = useVolumeInstrumentStore(
    (state) => state.backgroundColor,
  );
  const cameraResetToken = useVolumeInstrumentStore(
    (state) => state.cameraResetToken,
  );
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const liveColor = useVolumeInstrumentStore((state) => state.liveColor);
  const seedValue = useVolumeInstrumentStore((state) => state.seedValue);
  const previewSettings = useMemo<VolumePreviewSettings>(
    () => ({
      autoRotate,
      backgroundColor,
      gridDimensions,
      liveColor,
      seedValue,
    }),
    [
      autoRotate,
      backgroundColor,
      gridDimensions,
      liveColor,
      seedValue,
    ],
  );
  const canvasRef = useVolumeAutomataEngine(
    previewSettings,
    cameraResetToken,
  );

  return (
    <section
      className="volume-canvas-stage"
      aria-label="Three-dimensional cellular automata prototype"
    >
      <canvas
        ref={canvasRef}
        className="volume-automata-canvas"
        aria-label="Three-dimensional volume engine preview"
      />
      <div className="volume-skeleton-badge">
        <span>Lit voxel atlas</span>
        <small>Static seeded state - automata pass pending</small>
      </div>
    </section>
  );
}
