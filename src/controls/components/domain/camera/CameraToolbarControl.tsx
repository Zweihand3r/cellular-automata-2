import { Orbit, Rocket } from 'lucide-react';
import type { MouseEventHandler, RefObject } from 'react';
import type { CameraNavigationMode } from '../../../../constants/camera';
import { ExpandingToolbarRadioControl } from '../../ui/ExpandingToolbarRadioControl';

export function CameraToolbarControl({
  buttonRef,
  mode,
  onContextMenu,
  onExpandedChange,
  onModeChange,
}: {
  buttonRef: RefObject<HTMLButtonElement | null>;
  mode: CameraNavigationMode;
  onContextMenu: MouseEventHandler<HTMLButtonElement>;
  onExpandedChange: (expanded: boolean) => void;
  onModeChange: (mode: CameraNavigationMode) => void;
}) {
  return (
    <ExpandingToolbarRadioControl
      buttonRef={buttonRef}
      expandLabel="Camera navigation modes"
      label="Camera"
      options={[
        {
          value: 'orbit',
          label: 'Normal',
          icon: <Orbit aria-hidden="true" size={18} strokeWidth={2.25} />,
          contextMenuLabel: 'Camera controls',
          onContextMenu,
        },
        {
          value: 'fly',
          label: 'Fly',
          icon: <Rocket aria-hidden="true" size={18} strokeWidth={2.25} />,
          contextMenuLabel: 'Camera controls',
          onContextMenu,
        },
      ]}
      value={mode}
      onChange={onModeChange}
      onExpandedChange={onExpandedChange}
    />
  );
}
