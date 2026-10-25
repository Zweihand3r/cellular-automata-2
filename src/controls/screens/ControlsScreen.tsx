import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { PanelScreen, PanelScreenContent } from '../components/layout/PanelScreen';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import {
  ControlReferenceGroup,
} from '../components/domain/reference/ControlReference';
import {
  createControlCombo,
  createKeyCombo,
  type ControlReferenceItem,
} from '../components/domain/reference/controlReferenceModel';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './ControlsScreen.css';
import { NORMAL_CAMERA_CONTROLS, FLY_CAMERA_CONTROLS, CAMERA_SHORTCUTS } from '../components/domain/camera/cameraReference';

type ControlsScreenProps = {
  onBack: () => void;
};

const brushControls: ControlReferenceItem[] = [
  { control: { type: 'mouse-button', button: 'left', label: 'LMB' }, action: 'Paint' },
  { control: { type: 'mouse-button', button: 'right', label: 'RMB' }, action: 'Erase' },
  { control: { type: 'mouse-wheel', label: 'Mouse wheel' }, action: 'Brush size up/down' },
  { control: createKeyCombo('Shift', '1'), action: 'Square brush' },
  { control: createKeyCombo('Shift', '2'), action: 'Diamond brush' },
  { control: createKeyCombo('Shift', '3'), action: 'Circle brush' },
  { control: createKeyCombo('Shift', '4'), action: 'Procedural brush' },
];

const generalControls: ControlReferenceItem[] = [
  { control: { type: 'key', label: 'Space' }, action: 'Play/pause simulation' },
  { control: { type: 'key', label: 'Ctrl' }, action: 'Open/close panel' },
  { control: { type: 'key', label: 'R' }, action: 'Randomize instrument' },
  { control: { type: 'key', label: 'C' }, action: 'Clear canvas' },
  { control: { type: 'key', label: 'T' }, action: 'Re-seed canvas' },
  { control: { type: 'key', label: '~' }, action: 'Toggle CA console' },
  { control: createKeyCombo('Shift', '1'), action: 'Von Neumann 4 neighborhood' },
  { control: createKeyCombo('Shift', '2'), action: 'Moore 8 neighborhood' },
  { control: createKeyCombo('Shift', '3'), action: 'Von Neumann 12 neighborhood' },
  { control: createKeyCombo('Shift', '4'), action: 'Moore 24 neighborhood' },
  { control: createKeyCombo('Shift', 'Q'), action: 'Previous neighborhood' },
  { control: createKeyCombo('Shift', 'E'), action: 'Next neighborhood' },
];

const visualControls: ControlReferenceItem[] = [
  { control: { type: 'key', label: '1' }, action: 'Base-only composition' },
  { control: { type: 'key', label: '2' }, action: 'Age composition' },
  { control: { type: 'key', label: '3' }, action: 'Age + Trails composition' },
  { control: { type: 'key', label: '4' }, action: 'Trails composition' },
  { control: { type: 'key', label: '5' }, action: 'Toggle Refractory layer' },
];

const flatGeneralControls: ControlReferenceItem[] = [
  { control: { type: 'key', label: 'B' }, action: 'Activate/deactivate brush' },
  ...generalControls,
  {
    control: createControlCombo(
      { type: 'key', label: 'Shift' },
      { type: 'mouse-wheel', label: 'Mouse wheel' },
    ),
    action: 'Speed up/down',
  },
];

const flatViewControls: ControlReferenceItem[] = [
  { control: { type: 'mouse-wheel', label: 'Mouse wheel' }, action: 'Zoom in/out' },
  { control: { type: 'mouse-button', button: 'left', label: 'LMB' }, action: 'Pan zoomed view' },
  { control: { type: 'mouse-button', button: 'middle', label: 'MMB' }, action: 'Pan zoomed view' },
];

const selectionControls: ControlReferenceItem[] = [
  { control: { type: 'mouse-button', button: 'left', label: 'LMB' }, action: 'Drag to select; inside to move; bottom-right handle to resize' },
  { control: { type: 'mouse-button', button: 'middle', label: 'MMB' }, action: 'Pan zoomed view' },
  { control: { type: 'key', label: 'Escape' }, action: 'Clear selection' },
];

const planetViewControls: ControlReferenceItem[] = [
  { control: { type: 'mouse-wheel', label: 'Mouse wheel' }, action: 'Zoom camera' },
  { control: { type: 'mouse-button', button: 'left', label: 'LMB' }, action: 'Orbit camera' },
];

export function ControlsScreen({ onBack }: ControlsScreenProps) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'controls',
  });
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const cameraMode = useInstrumentStore((state) => state.cameraNavigation.mode);
  const landscapeViewControls = [
    ...(cameraMode === 'fly' ? FLY_CAMERA_CONTROLS : NORMAL_CAMERA_CONTROLS),
    ...CAMERA_SHORTCUTS,
  ];

  return (
    <PanelScreen>
      <PanelScreenHeader
        title="Shortcuts"
        onBack={onBack}
      />

      <PanelScreenContent
        className="controls-screen-content"
        inset
        ref={contentRef}
      >
        {displayMode === 'flat' && (
          <ControlReferenceGroup title="When selection cursor is active" items={selectionControls} />
        )}
        {displayMode === 'flat' && (
          <ControlReferenceGroup
            title="When brush is active"
            items={brushControls}
          />
        )}
        <ControlReferenceGroup
          title={displayMode === 'landscape' ? 'Landscape view' : displayMode === 'planet' ? 'Planet view' : 'Flat view'}
          items={displayMode === 'landscape' ? landscapeViewControls : displayMode === 'planet' ? planetViewControls : flatViewControls}
        />
        <ControlReferenceGroup
          title="Visual"
          items={visualControls}
        />
        <ControlReferenceGroup
          title="General"
          items={displayMode === 'flat' ? flatGeneralControls : generalControls}
        />
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
