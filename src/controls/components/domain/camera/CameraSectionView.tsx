import { RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  CAMERA_NAVIGATION_OPTIONS,
  type CameraNavigationMode,
  type CameraNavigationSettings,
} from '../../../../constants/camera';
import type { ControlSectionId } from '../../../../state/useUiStore';
import { CollapsibleSection } from '../../layout/CollapsibleSection';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { ControlOverrideNote } from '../../layout/ControlOverrideNote';
import { Button } from '../../ui/Button';
import { Select } from '../../ui/select/Select';
import { ToolbarSelect } from '../../ui/select/ToolbarSelect';
import { FlyCameraControls } from './FlyCameraControls';
import { FlyCameraSpeedToolbarControl } from './FlyCameraSpeedToolbarControl';

export function CameraSectionView({
  sectionId,
  navigation,
  normalControls,
  normalToolbarControl,
  hint,
  navigationToolbarMaxWidth,
  showToolbarReset = true,
  viewControls,
  onModeChange,
  onSpeedChange,
  onAccelerationChange,
  onBrakingChange,
  onReset,
}: {
  sectionId: ControlSectionId;
  navigation: CameraNavigationSettings;
  normalControls?: ReactNode;
  normalToolbarControl?: ReactNode;
  hint?: ReactNode;
  /** Narrows the collapsed-header navigation select to save header space. */
  navigationToolbarMaxWidth?: number;
  showToolbarReset?: boolean;
  viewControls?: ReactNode;
  onModeChange: (mode: CameraNavigationMode) => void;
  onSpeedChange: (value: number) => void;
  onAccelerationChange: (value: number) => void;
  onBrakingChange: (value: number) => void;
  onReset: () => void;
}) {
  const flying = navigation.mode === 'fly';

  return (
    <CollapsibleSection
      sectionId={sectionId}
      title="Camera"
      controls={[
        {
          id: 'camera-navigation',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Camera navigation"
              maxWidth={navigationToolbarMaxWidth}
              options={CAMERA_NAVIGATION_OPTIONS}
              value={navigation.mode}
              onChange={onModeChange}
            />
          ),
        },
        {
          id: 'camera-settings',
          visibility: 'collapsed',
          content: flying
            ? <FlyCameraSpeedToolbarControl speed={navigation.speed} onChange={onSpeedChange} />
            : normalToolbarControl,
          hidden: !flying && !normalToolbarControl,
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
      <ControlFieldRow label="Navigation">
        <Select
          ariaLabel="Camera navigation"
          options={CAMERA_NAVIGATION_OPTIONS}
          value={navigation.mode}
          onChange={onModeChange}
        />
      </ControlFieldRow>
      {!flying && viewControls && (
        <ControlFieldRow label="View">
          {viewControls}
        </ControlFieldRow>
      )}
      {flying ? (
        <FlyCameraControls
          settings={navigation}
          onSpeedChange={onSpeedChange}
          onAccelerationChange={onAccelerationChange}
          onBrakingChange={onBrakingChange}
        />
      ) : normalControls}
      <ControlOverrideNote>
        {flying
          ? 'Click the canvas to look. WASD moves, Q/E moves down/up, and Esc releases the pointer.'
          : 'Drag to rotate, scroll to zoom, and right-drag to pan.'}
      </ControlOverrideNote>
      {hint && <ControlOverrideNote>{hint}</ControlOverrideNote>}
      <Button fullWidth icon={<RotateCcw size={15} strokeWidth={2.25} />} onClick={onReset}>
        Reset view
      </Button>
    </CollapsibleSection>
  );
}
