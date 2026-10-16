import {
  AppWindow,
  PanelRight,
  RectangleHorizontal,
  type LucideIcon,
} from 'lucide-react';
import type { ControlPanelMode } from '../../../../state/useUiStore';
import { ExpandingToolbarRadioControl } from '../../ui/ExpandingToolbarRadioControl';

type PanelModeOption = {
  icon: LucideIcon;
  id: ControlPanelMode;
  label: string;
};

const panelModeOptions: readonly PanelModeOption[] = [
  {
    icon: AppWindow,
    id: 'undocked-full',
    label: 'Undocked full controls',
  },
  {
    icon: RectangleHorizontal,
    id: 'undocked-toolbar',
    label: 'Undocked toolbar only',
  },
  {
    icon: PanelRight,
    id: 'docked',
    label: 'Docked controls',
  },
];

export function PanelModeToolbarControl({
  mode,
  onExpandedChange,
  onModeChange,
}: {
  mode: ControlPanelMode;
  onExpandedChange: (expanded: boolean) => void;
  onModeChange: (mode: ControlPanelMode) => void;
}) {
  return (
    <ExpandingToolbarRadioControl
      expandLabel="Panel modes"
      label="Panel mode"
      options={panelModeOptions.map(({ icon: Icon, id, label }) => ({
        icon: <Icon aria-hidden="true" size={18} strokeWidth={2.25} />,
        label,
        value: id,
      }))}
      value={mode}
      onChange={onModeChange}
      onExpandedChange={onExpandedChange}
    />
  );
}
