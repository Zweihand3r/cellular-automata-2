import { CAMERA_PROJECTION_OPTIONS } from '../../constants/camera';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CameraSectionView } from '../components/domain/camera/CameraSectionView';
import {
  CameraViewButtons,
  CameraViewToolbarButtons,
} from '../components/domain/camera/CameraViewButtons';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { Select } from '../components/ui/select/Select';

export function CameraSection() {
  const navigation = useInstrumentStore((state) => state.cameraNavigation);
  const projection = useInstrumentStore((state) => state.sceneCameraProjection);
  const setProjection = useInstrumentStore((state) => state.setSceneCameraProjection);
  const setMode = useInstrumentStore((state) => state.setCameraMode);
  const setSpeed = useInstrumentStore((state) => state.setFlyCameraSpeed);
  const setAcceleration = useInstrumentStore((state) => state.setFlyCameraAcceleration);
  const setBraking = useInstrumentStore((state) => state.setFlyCameraBraking);
  const reset = useInstrumentStore((state) => state.resetSceneCamera);
  const form = useInstrumentStore((state) => state.sceneForm);
  const applyView = useInstrumentStore((state) => state.applySceneCameraView);
  // Plane's view presets replace the header Reset; Overhead is its default view.
  const headerViews = form === 'plane' && navigation.mode !== 'fly';

  return (
    <CameraSectionView
      sectionId="camera"
      navigation={navigation}
      navigationToolbarMaxWidth={58}
      showToolbarReset={!headerViews}
      viewControls={form === 'plane' ? <CameraViewButtons onChange={applyView} /> : undefined}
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
      normalToolbarControl={form === 'plane'
        ? <CameraViewToolbarButtons onChange={applyView} />
        : undefined}
    />
  );
}
