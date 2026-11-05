import { Earth } from 'lucide-react';
import type { MouseEventHandler, RefObject } from 'react';
import type { SceneForm } from '../../../../constants/scene';
import { ExpandingToolbarRadioControl } from '../../ui/ExpandingToolbarRadioControl';
import { ViewAerialIcon } from '../../ui/icons/CameraViewIcons';

export function SceneToolbarControl({
  buttonRef,
  form,
  onContextMenu,
  onExpandedChange,
  onFormChange,
}: {
  buttonRef: RefObject<HTMLButtonElement | null>;
  form: SceneForm;
  onContextMenu: MouseEventHandler<HTMLButtonElement>;
  onExpandedChange: (expanded: boolean) => void;
  onFormChange: (form: SceneForm) => void;
}) {
  return (
    <ExpandingToolbarRadioControl<SceneForm>
      buttonRef={buttonRef}
      expandLabel="Scene forms"
      label="Scene"
      options={[
        {
          value: 'plane',
          label: 'Plane',
          icon: <ViewAerialIcon aria-hidden="true" size={18} strokeWidth={2.25} />,
          contextMenuLabel: 'Scene controls',
          onContextMenu,
        },
        {
          value: 'planet',
          label: 'Planet',
          icon: <Earth aria-hidden="true" size={18} strokeWidth={2.25} />,
          contextMenuLabel: 'Scene controls',
          onContextMenu,
        },
      ]}
      value={form}
      onChange={onFormChange}
      onExpandedChange={onExpandedChange}
    />
  );
}
