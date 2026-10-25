import { CAMERA_PROJECTION_OPTIONS } from '../../constants/camera';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CameraSectionView } from '../components/domain/camera/CameraSectionView';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { Select } from '../components/ui/select/Select';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';

export function CameraSection() {
  const navigation = useInstrumentStore((state) => state.cameraNavigation);
  const projection = useInstrumentStore((state) => state.landscapeCameraProjection);
  const setProjection = useInstrumentStore((state) => state.setLandscapeCameraProjection);
  const setMode = useInstrumentStore((state) => state.setCameraMode);
  const setSpeed = useInstrumentStore((state) => state.setFlyCameraSpeed);
  const setAcceleration = useInstrumentStore((state) => state.setFlyCameraAcceleration);
  const setBraking = useInstrumentStore((state) => state.setFlyCameraBraking);
  const reset = useInstrumentStore((state) => state.resetLandscapeCamera);

  return (
    <CameraSectionView
      sectionId="camera"
      navigation={navigation}
      onModeChange={setMode}
      onSpeedChange={setSpeed}
      onAccelerationChange={setAcceleration}
      onBrakingChange={setBraking}
      onReset={reset}
      hint={navigation.mode === 'fly'
        ? 'Fly uses Perspective and movement scales with the scene. Your Normal projection is retained.'
        : undefined}
      normalControls={(
        <ControlFieldRow label="Projection">
          <Select
            ariaLabel="Camera projection"
            options={CAMERA_PROJECTION_OPTIONS}
            value={projection}
            onChange={setProjection}
          />
        </ControlFieldRow>
      )}
      normalToolbarControl={(
        <ToolbarSelect
          ariaLabel="Camera projection"
          options={CAMERA_PROJECTION_OPTIONS}
          value={projection}
          onChange={setProjection}
        />
      )}
    />
  );
}
