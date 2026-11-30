import { RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import type { CameraNavigationSettings } from '../../../../constants/camera';
import type { ControlSectionId } from '../../../../state/useUiStore';
import { CollapsibleSection } from '../../layout/CollapsibleSection';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { ControlOverrideNote } from '../../layout/ControlOverrideNote';
import { Button } from '../../ui/Button';
import { FlyCameraControls } from './FlyCameraControls';
import { FlyCameraSpeedToolbarControl } from './FlyCameraSpeedToolbarControl';

export function CameraSectionView({
  sectionId,
  navigation,
  settingsControls,
  toolbarControl,
  hint,
  showToolbarReset = true,
  viewControls,
  onSpeedChange,
  onAccelerationChange,
  onBrakingChange,
  onReset,
}: {
  sectionId: ControlSectionId;
  navigation: CameraNavigationSettings;
  settingsControls?: ReactNode;
  toolbarControl?: ReactNode;
  hint?: ReactNode;
  showToolbarReset?: boolean;
  viewControls?: ReactNode;
  onSpeedChange: (value: number) => void;
  onAccelerationChange: (value: number) => void;
  onBrakingChange: (value: number) => void;
  onReset: () => void;
}) {
  return (
    <CollapsibleSection
      sectionId={sectionId}
      title="Camera"
      controls={[
        {
          id: 'camera-settings',
          visibility: 'collapsed',
          content: toolbarControl,
          hidden: !toolbarControl,
        },
        {
          id: 'camera-fly-speed',
          visibility: 'collapsed',
          content: <FlyCameraSpeedToolbarControl speed={navigation.speed} onChange={onSpeedChange} />,
        },
        {
          id: 'camera-reset',
          visibility: 'collapsed',
          icon: RotateCcw,
          label: 'Reset camera view',
          onClick: onReset,
          hidden: !showToolbarReset,
        },
      ]}
    >
      {viewControls && (
        <ControlFieldRow label="View">
          {viewControls}
        </ControlFieldRow>
      )}
      {settingsControls}
      <FlyCameraControls
        settings={navigation}
        onSpeedChange={onSpeedChange}
        onAccelerationChange={onAccelerationChange}
        onBrakingChange={onBrakingChange}
      />
      <ControlOverrideNote>
        Drag to rotate, middle-drag to pan, and scroll to zoom. Hold right-click
        to fly: WASD moves, Q/E moves down/up, Shift speeds up, and scrolling
        changes fly speed.
      </ControlOverrideNote>
      {hint && <ControlOverrideNote>{hint}</ControlOverrideNote>}
      <Button fullWidth icon={<RotateCcw size={15} strokeWidth={2.25} />} onClick={onReset}>
        Reset view
      </Button>
    </CollapsibleSection>
  );
}
