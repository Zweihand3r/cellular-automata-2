import { Palette } from 'lucide-react';
import {
  DEFAULT_LINEAGE_IDENTITIES,
  findDefaultLineageIdentity,
} from '../../../constants/lineages';
import { PopoverButton } from '../../components/ui/PopoverButton';
import { ColorSwatchButton } from '../../components/ui/color-picker/ColorSwatches';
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

  return (
    <PopoverButton
      label={ariaLabel}
      className="lineage-identity-picker-trigger"
      icon={<Palette aria-hidden="true" size={16} strokeWidth={2.2} />}
      popoverClassName="color-picker-popover lineage-identity-picker-popover"
    >
      {({ closePopover }) => (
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
                onClick={() => {
                  onSelect(identity.color);
                  closePopover();
                }}
              />
            );
          })}
        </div>
      )}
    </PopoverButton>
  );
}
