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

const orbitViewControls: ControlReferenceItem[] = [
  {
    control: { type: 'mouse-button', button: 'left', label: 'LMB' },
    action: 'Orbit camera',
  },
  {
    control: { type: 'mouse-wheel', label: 'Mouse wheel' },
    action: 'Zoom camera',
  },
  {
    control: { type: 'mouse-button', button: 'right', label: 'RMB' },
    action: 'Pan camera',
  },
];

const flyViewControls: ControlReferenceItem[] = [
  {
    control: { type: 'key', label: 'WASD' },
    action: 'Fly forward, left, back, and right',
  },
  {
    control: { type: 'key', label: 'Q / E' },
    action: 'Fly down and up',
  },
  {
    control: { type: 'mouse-button', button: 'left', label: 'LMB' },
    action: 'Capture mouse look',
  },
  { control: { type: 'key', label: 'Esc' }, action: 'Release mouse look' },
];

const commonViewControls: ControlReferenceItem[] = [
  { control: { type: 'key', label: 'F' }, action: 'Toggle orbit/fly camera' },
  { control: { type: 'key', label: 'V' }, action: 'Reset camera' },
];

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
    ...(cameraMode === 'fly' ? flyViewControls : orbitViewControls),
    ...commonViewControls,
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
