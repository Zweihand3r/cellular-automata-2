import { Orbit } from 'lucide-react';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { CameraSectionView } from '../components/domain/camera/CameraSectionView';
import { Switch } from '../components/ui/Switch';
import { ToolbarToggle } from '../components/ui/ToolbarToggle';

export function VolumeCameraSection() {
  const mode = useVolumeInstrumentStore((state) => state.cameraMode);
  const speed = useVolumeInstrumentStore((state) => state.flyCameraSpeed);
  const acceleration = useVolumeInstrumentStore((state) => state.flyCameraAcceleration);
  const braking = useVolumeInstrumentStore((state) => state.flyCameraBraking);
  const autoRotate = useVolumeInstrumentStore((state) => state.autoRotate);
  const setMode = useVolumeInstrumentStore((state) => state.setCameraMode);
  const setSpeed = useVolumeInstrumentStore((state) => state.setFlyCameraSpeed);
  const setAcceleration = useVolumeInstrumentStore((state) => state.setFlyCameraAcceleration);
  const setBraking = useVolumeInstrumentStore((state) => state.setFlyCameraBraking);
  const setAutoRotate = useVolumeInstrumentStore((state) => state.setAutoRotate);
  const reset = useVolumeInstrumentStore((state) => state.resetCamera);

  return (
    <CameraSectionView
      sectionId="volume-camera"
      navigation={{ mode, speed, acceleration, braking }}
      onModeChange={setMode}
      onSpeedChange={setSpeed}
      onAccelerationChange={setAcceleration}
      onBrakingChange={setBraking}
      onReset={reset}
      normalControls={<Switch label="Auto orbit" checked={autoRotate} onChange={setAutoRotate} />}
      normalToolbarControl={(
        <ToolbarToggle
          label="Enable camera auto orbit"
          pressedLabel="Disable camera auto orbit"
          pressed={autoRotate}
          onToggle={() => setAutoRotate(!autoRotate)}
        >
          <Orbit aria-hidden="true" size={16} />
        </ToolbarToggle>
      )}
    />
  );
}
