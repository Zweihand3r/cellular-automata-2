import type {
  ControlPopoverButtonItem,
  ControlPopoverGroup,
  ControlPopoverItem,
} from './controlPopoverTypes';
import { ControlPopoverButton } from './ControlPopoverButton';
import { ControlPopoverSlider } from './ControlPopoverSlider';
import './ControlPopover.css';

export type {
  ControlPopoverButtonItem,
  ControlPopoverGroup,
  ControlPopoverItem,
  ControlPopoverSliderItem,
} from './controlPopoverTypes';

export type ControlPopoverProps = {
  groups: readonly ControlPopoverGroup[];
  onButtonSelected?: (item: ControlPopoverButtonItem) => void;
  onRequestClose?: () => void;
};

export function ControlPopover({
  groups,
  onButtonSelected,
  onRequestClose,
}: ControlPopoverProps) {
  const visibleGroups = groups.filter((group) => group.items.length > 0);

  return (
    <div className="control-popover">
      {visibleGroups.map((group) => (
        <div key={group.id} className="control-popover-group">
          {group.items.map((item) => renderControlPopoverItem(
            item,
            onButtonSelected,
            onRequestClose,
          ))}
        </div>
      ))}
    </div>
  );
}

function renderControlPopoverItem(
  item: ControlPopoverItem,
  onButtonSelected: ControlPopoverProps['onButtonSelected'],
  onRequestClose: ControlPopoverProps['onRequestClose'],
) {
  switch (item.type) {
    case 'button':
      return (
        <ControlPopoverButton
          key={item.id}
          item={item}
          onSelected={onButtonSelected}
          onRequestClose={onRequestClose}
        />
      );
    case 'slider':
      return (
        <ControlPopoverSlider
          key={`${item.id}:${item.readValue ? 'state' : 'controlled'}`}
          item={item}
        />
      );
    default: {
      const unhandledItem: never = item;
      return unhandledItem;
    }
  }
}
