import { Gauge, Orbit, RotateCcw } from 'lucide-react';
import {
  MAX_VOLUME_FLY_CAMERA_ACCELERATION,
  MAX_VOLUME_FLY_CAMERA_BRAKING,
  MAX_VOLUME_FLY_CAMERA_SPEED,
  MIN_VOLUME_FLY_CAMERA_ACCELERATION,
  MIN_VOLUME_FLY_CAMERA_BRAKING,
  MIN_VOLUME_FLY_CAMERA_SPEED,
} from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlRow } from '../components/layout/ControlRow';
import { Button } from '../components/ui/Button';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';
import { ToolbarSliderPopover } from '../components/ui/ToolbarSliderPopover';
import './VolumeCameraSection.css';

export function VolumeCameraSection() {
  const autoRotate = useVolumeInstrumentStore((state) => state.autoRotate);
  const cameraMode = useVolumeInstrumentStore((state) => state.cameraMode);
  const flyCameraAcceleration = useVolumeInstrumentStore(
    (state) => state.flyCameraAcceleration,
  );
  const flyCameraBraking = useVolumeInstrumentStore(
    (state) => state.flyCameraBraking,
  );
  const flyCameraSpeed = useVolumeInstrumentStore(
    (state) => state.flyCameraSpeed,
  );
  const resetCamera = useVolumeInstrumentStore((state) => state.resetCamera);
  const setAutoRotate = useVolumeInstrumentStore(
    (state) => state.setAutoRotate,
  );
  const setCameraMode = useVolumeInstrumentStore(
    (state) => state.setCameraMode,
  );
  const setFlyCameraAcceleration = useVolumeInstrumentStore(
    (state) => state.setFlyCameraAcceleration,
  );
  const setFlyCameraBraking = useVolumeInstrumentStore(
    (state) => state.setFlyCameraBraking,
  );
  const setFlyCameraSpeed = useVolumeInstrumentStore(
    (state) => state.setFlyCameraSpeed,
  );
  const isFlyCamera = cameraMode === 'fly';

  return (
    <CollapsibleSection
      controls={[
        isFlyCamera
          ? {
              id: 'fly-camera-speed',
              visibility: 'collapsed',
              content: (
                <ToolbarSliderPopover
                  ariaValueText={`${flyCameraSpeed.toFixed(1)} units per second`}
                  icon={Gauge}
                  label={`Adjust fly camera speed, ${flyCameraSpeed.toFixed(1)} units per second`}
                  max={MAX_VOLUME_FLY_CAMERA_SPEED}
                  min={MIN_VOLUME_FLY_CAMERA_SPEED}
                  output={`${flyCameraSpeed.toFixed(1)} u/s`}
                  popoverLabel="Fly speed"
                  step={0.1}
                  value={flyCameraSpeed}
                  onChange={setFlyCameraSpeed}
                />
              ),
            }
          : {
              icon: Orbit,
              label: 'Enable camera auto rotate',
              pressed: autoRotate,
              pressedLabel: 'Disable camera auto rotate',
              visibility: 'collapsed',
              onToggle: () => setAutoRotate(!autoRotate),
            },
        {
          icon: RotateCcw,
          label: 'Reset camera view',
          visibility: 'collapsed',
          onClick: resetCamera,
        },
      ]}
      sectionId="volume-camera"
      title="Camera"
    >
      <Switch
        checked={isFlyCamera}
        label="Fly camera"
        onChange={(enabled) => setCameraMode(enabled ? 'fly' : 'orbit')}
      />

      {isFlyCamera ? (
        <>
          <ControlRow>
            <span>Speed</span>
            <Slider
              aria-label="Fly camera speed"
              max={MAX_VOLUME_FLY_CAMERA_SPEED}
              min={MIN_VOLUME_FLY_CAMERA_SPEED}
              step={0.1}
              value={flyCameraSpeed}
              valueInput={{
                ariaLabel: 'Fly camera speed value',
                onChange: setFlyCameraSpeed,
                suffix: 'u/s',
              }}
            />
          </ControlRow>

          <ControlRow>
            <span>Acceleration</span>
            <Slider
              aria-label="Fly camera acceleration"
              max={MAX_VOLUME_FLY_CAMERA_ACCELERATION}
              min={MIN_VOLUME_FLY_CAMERA_ACCELERATION}
              step={0.25}
              value={flyCameraAcceleration}
              valueInput={{
                ariaLabel: 'Fly camera acceleration value',
                onChange: setFlyCameraAcceleration,
                suffix: '×/s',
              }}
            />
          </ControlRow>

          <ControlRow>
            <span>Braking</span>
            <Slider
              aria-label="Fly camera braking"
              max={MAX_VOLUME_FLY_CAMERA_BRAKING}
              min={MIN_VOLUME_FLY_CAMERA_BRAKING}
              step={0.1}
              value={flyCameraBraking}
              valueInput={{
                ariaLabel: 'Fly camera braking value',
                onChange: setFlyCameraBraking,
                suffix: '×/s',
              }}
            />
          </ControlRow>

          <p className="volume-camera-hint">
            Click the canvas to look · Esc releases
          </p>
        </>
      ) : (
        <Switch
          checked={autoRotate}
          label="Auto rotate"
          onChange={setAutoRotate}
        />
      )}

      <Button
        fullWidth
        icon={<RotateCcw size={15} strokeWidth={2.25} />}
        onClick={resetCamera}
      >
        Reset view
      </Button>
    </CollapsibleSection>
  );
}
