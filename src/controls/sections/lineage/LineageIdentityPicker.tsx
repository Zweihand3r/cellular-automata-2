import { createPortal } from 'react-dom';
import { Palette } from 'lucide-react';
import {
  DEFAULT_LINEAGE_IDENTITIES,
  findDefaultLineageIdentity,
} from '../../../constants/lineages';
import { Button } from '../../components/ui/Button';
import { ColorSwatchButton } from '../../components/ui/color-picker/ColorSwatches';
import { PopoverSurface } from '../../components/ui/PopoverSurface';
import { useAnchoredPopover } from '../../hooks/useAnchoredPopover';
import './LineageIdentityPicker.css';

type LineageIdentityPickerProps = {
  'aria-label': string;
  value: string;
  onSelect: (color: string) => void;
};

export function LineageIdentityPicker({
  'aria-label': ariaLabel,
  onSelect,
  value,
}: LineageIdentityPickerProps) {
  const selectedIdentity = findDefaultLineageIdentity(value);
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover();

  const openPicker = (focusPopover: boolean) => {
    openPopover({ focusPopover });
  };

  const selectIdentity = (color: string) => {
    onSelect(color);
    closePopover();
  };

  return (
    <>
      <Button
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        className="lineage-identity-picker-trigger"
        icon={<Palette aria-hidden="true" size={16} strokeWidth={2.2} />}
        title={ariaLabel}
        onClick={(event) => (
          isOpen ? closePopover() : openPicker(event.detail === 0)
        )}
      />

      {isOpen && createPortal(
        <PopoverSurface
          ref={popoverRef}
          aria-label={ariaLabel}
          className="color-picker-popover lineage-identity-picker-popover"
          role="dialog"
          style={position}
          tabIndex={-1}
        >
          <div
            aria-label="Lineage identity colors"
            className="lineage-identity-picker-grid"
            role="group"
          >
            {DEFAULT_LINEAGE_IDENTITIES.map((identity) => {
              const isSelected = identity.color === selectedIdentity?.color;

              return (
                <ColorSwatchButton
                  key={identity.color}
                  aria-label={`Use ${identity.name} Lineage`}
                  aria-pressed={isSelected}
                  color={identity.color}
                  className={[
                    'lineage-identity-picker-option',
                    isSelected ? 'is-selected' : '',
                  ].filter(Boolean).join(' ')}
                  title={`${identity.name} Lineage`}
                  onClick={() => selectIdentity(identity.color)}
                />
              );
            })}
          </div>
        </PopoverSurface>,
        document.body,
      )}
    </>
  );
}
