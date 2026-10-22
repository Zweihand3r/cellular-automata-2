import { Camera, Grid3X3 } from 'lucide-react';
import type { MouseEventHandler, RefObject } from 'react';
import type { LandscapeCameraProjection } from '../../../../constants/landscape';
import { ExpandingToolbarRadioControl } from '../../ui/ExpandingToolbarRadioControl';

export function LandscapeCameraToolbarControl({
  buttonRef,
  projection,
  onContextMenu,
  onExpandedChange,
  onProjectionChange,
}: {
  buttonRef: RefObject<HTMLButtonElement | null>;
  projection: LandscapeCameraProjection;
  onContextMenu: MouseEventHandler<HTMLButtonElement>;
  onExpandedChange: (expanded: boolean) => void;
  onProjectionChange: (projection: LandscapeCameraProjection) => void;
}) {
  return (
    <ExpandingToolbarRadioControl
      buttonRef={buttonRef}
      expandLabel="Camera projections"
      label="Landscape camera"
      options={[
        {
          value: 'perspective',
          label: 'Perspective',
          icon: <Camera aria-hidden="true" size={18} strokeWidth={2.25} />,
          contextMenuLabel: 'Camera controls',
          onContextMenu,
        },
        {
          value: 'orthographic',
          label: 'Orthographic',
          icon: <Grid3X3 aria-hidden="true" size={18} strokeWidth={2.25} />,
          contextMenuLabel: 'Camera controls',
          onContextMenu,
        },
      ]}
      value={projection}
      onChange={onProjectionChange}
      onExpandedChange={onExpandedChange}
    />
  );
}
