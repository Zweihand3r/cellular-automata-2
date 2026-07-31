import { Library } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';
import { useAnchoredPopover } from '../../../hooks/useAnchoredPopover';
import { Button } from '../../ui/Button';
import { PopoverSurface } from '../../ui/PopoverSurface';
import './SeedPresetMenu.css';

type SeedPresetMenuItem = {
  id: string;
  name: string;
};

export function SeedPresetMenu<TPreset extends SeedPresetMenuItem>({
  ariaLabel,
  onSelect,
  presets,
}: {
  ariaLabel: string;
  onSelect: (preset: TPreset) => void;
  presets: readonly TPreset[];
}) {
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover();

  return (
    <>
      <Button
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={ariaLabel}
        className="seed-preset-menu-trigger"
        icon={<Library aria-hidden="true" size={15} strokeWidth={2.25} />}
        title={ariaLabel}
        onClick={(event) => (
          isOpen
            ? closePopover()
            : openPopover({ focusPopover: event.detail === 0 })
        )}
      />

      {isOpen && createPortal(
        <PopoverSurface
          ref={popoverRef}
          aria-label={ariaLabel}
          className="seed-preset-menu"
          role="menu"
          style={position as CSSProperties}
          tabIndex={-1}
        >
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="seed-preset-menu-item"
              role="menuitem"
              onClick={() => {
                onSelect(preset);
                closePopover();
              }}
            >
              {preset.name}
            </button>
          ))}
        </PopoverSurface>,
        document.body,
      )}
    </>
  );
}
