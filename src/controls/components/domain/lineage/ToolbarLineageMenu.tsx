import type { CSSProperties } from 'react';
import type { Lineage } from '../../../../constants/lineages';
import { ColorSwatchButton } from '../../ui/color-picker/ColorSwatches';
import { ToolbarPopoverButton } from '../../ui/ToolbarPopoverButton';
import './ToolbarLineageMenu.css';

export function ToolbarLineageMenu({
  lineages,
  onSelect,
  selectedLineageId,
}: {
  lineages: readonly Lineage[];
  onSelect: (lineageId: number) => void;
  selectedLineageId: number;
}) {
  const selectedLineage = lineages.find(
    (lineage) => lineage.id === selectedLineageId,
  ) ?? lineages[0];
  const label = `Select lineage, current ${selectedLineage?.label ?? 'lineage'}`;

  return (
    <ToolbarPopoverButton
      className="toolbar-lineage-menu-trigger"
      label={label}
      popoverClassName="toolbar-lineage-menu"
      popoverLabel="Select lineage"
      triggerContent={(
        <span
          aria-hidden="true"
          className="toolbar-lineage-menu-current"
          style={{
            '--toolbar-lineage-color': selectedLineage?.color ?? '#ffffff',
          } as CSSProperties}
        />
      )}
    >
      {({ closePopover }) => (
        <div
          aria-label="Available lineages"
          className="toolbar-lineage-menu-grid"
          role="group"
        >
          {lineages.map((lineage) => {
            const isSelected = lineage.id === selectedLineageId;

            return (
              <ColorSwatchButton
                key={lineage.id}
                aria-label={`Select ${lineage.label}`}
                aria-pressed={isSelected}
                className={[
                  'toolbar-lineage-menu-option',
                  isSelected ? 'is-selected' : '',
                ].filter(Boolean).join(' ')}
                color={lineage.color}
                title={lineage.label}
                onClick={(event) => {
                  const restoreFocus = event.detail === 0;

                  onSelect(lineage.id);
                  closePopover({ restoreFocus });
                }}
              />
            );
          })}
        </div>
      )}
    </ToolbarPopoverButton>
  );
}
