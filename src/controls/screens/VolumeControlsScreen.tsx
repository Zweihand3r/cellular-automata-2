import { NORMAL_CAMERA_CONTROLS, FLY_CAMERA_CONTROLS, CAMERA_SHORTCUTS } from '../components/domain/camera/cameraReference';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import {
  ControlReferenceGroup,
} from '../components/domain/reference/ControlReference';
import {
  createKeyCombo,
  type ControlReferenceItem,
} from '../components/domain/reference/controlReferenceModel';
import { PanelScreen, PanelScreenContent } from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './VolumeControlsScreen.css';

type VolumeControlsScreenProps = {
  onBack: () => void;
};

const volumeSimulationControls: ControlReferenceItem[] = [
  {
    control: { type: 'key', label: 'Space' },
    action: 'Play/pause simulation',
  },
  {
    control: { type: 'key', label: '.' },
    action: 'Advance one step while paused',
  },
  {
    control: { type: 'key', label: 'T' },
    action: 'Reroll/reapply current seed',
  },
  {
    control: { type: 'key', label: 'R' },
    action: 'Randomize unlocked volume controls',
  },
  { control: { type: 'key', label: 'C' }, action: 'Clear volume' },
  { control: createKeyCombo('Shift', 'R'), action: 'Start/stop video recording' },
  {
    control: { type: 'key', label: '[' },
    action: 'Decrease simulation speed',
  },
  {
    control: { type: 'key', label: ']' },
    action: 'Increase simulation speed',
  },
];

const volumeConfigurationControls: ControlReferenceItem[] = [
  {
    control: createKeyCombo('Shift', '1'),
    action: 'Von Neumann 6 neighborhood',
  },
  {
    control: createKeyCombo('Shift', '2'),
    action: 'Moore 26 neighborhood',
  },
  { control: { type: 'key', label: '1' }, action: 'Base only, preserve Refractory' },
  { control: { type: 'key', label: '2' }, action: 'Age, preserve Refractory' },
  {
    control: { type: 'key', label: '3' },
    action: 'Age + Trails, preserve Refractory',
  },
  {
    control: { type: 'key', label: '4' },
    action: 'Trails, preserve Refractory',
  },
  { control: { type: 'key', label: '5' }, action: 'Toggle Refractory layer' },
  { control: { type: 'key', label: 'Ctrl' }, action: 'Open/close panel' },
];

export function VolumeControlsScreen({
  onBack,
}: VolumeControlsScreenProps) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'controls',
  });
  const cameraMode = useVolumeInstrumentStore((state) => state.cameraMode);
  const volumeViewControls = [
    ...(cameraMode === 'fly' ? FLY_CAMERA_CONTROLS : NORMAL_CAMERA_CONTROLS),
    ...CAMERA_SHORTCUTS,
  ];

  return (
    <PanelScreen>
      <PanelScreenHeader title="3D Shortcuts" onBack={onBack} />

      <PanelScreenContent
        className="volume-controls-screen-content"
        inset
        ref={contentRef}
      >
        <ControlReferenceGroup
          items={volumeViewControls}
          title="Volume view"
        />
        <ControlReferenceGroup
          items={volumeSimulationControls}
          title="Simulation"
        />
        <ControlReferenceGroup
          items={volumeConfigurationControls}
          title="Configuration"
        />

        <p className="volume-controls-note">
          {cameraMode === 'fly'
            ? 'Fly movement works while mouse look is captured. '
            : ''}
          Seed settings wait for Apply or T. Rule and visual changes affect
          the current volume without rebuilding its live state.
        </p>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
