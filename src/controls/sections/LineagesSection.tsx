import { Eye, EyeOff, GitBranch, Plus, Trash2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { MAX_LINEAGES } from '../../constants/lineages';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { Toggle } from '../components/Toggle';
import './LineagesSection.css';

export function LineagesSection() {
  const lineages = useInstrumentStore((state) => state.lineages);
  const selectedLineageId = useInstrumentStore((state) => state.selectedLineageId);
  const lineageColorEnabled = useInstrumentStore((state) => state.lineageColorEnabled);
  const createLineage = useInstrumentStore((state) => state.createLineage);
  const deleteLineage = useInstrumentStore((state) => state.deleteLineage);
  const selectLineage = useInstrumentStore((state) => state.selectLineage);
  const toggleLineageColor = useInstrumentStore((state) => state.toggleLineageColor);
  const selectedLineage =
    lineages.find((lineage) => lineage.id === selectedLineageId) ?? lineages[0];
  const canShowLineageColor = lineages.length > 1;
  const canCreateLineage = lineages.length < MAX_LINEAGES;
  const canDeleteLineage = selectedLineageId !== 0 && Boolean(selectedLineage);

  return (
    <CollapsibleSection
      className="lineages-section"
      buttons={[
        {
          icon: EyeOff,
          label: 'Show lineage color',
          disabled: !canShowLineageColor,
          onToggle: toggleLineageColor,
          pressed: lineageColorEnabled,
          pressedIcon: Eye,
          pressedLabel: 'Hide lineage color',
        },
      ]}
      icon={GitBranch}
      sectionId="lineages"
      title="Lineages"
    >
      <div className="lineage-button-grid" aria-label="Select lineage">
        <div className="lineage-button-list">
          {lineages.map((lineage) => {
            const isSelected = lineage.id === selectedLineageId;

            return (
              <Toggle
                key={lineage.id}
                className="lineage-toggle"
                pressed={isSelected}
                style={{
                  '--lineage-color': lineage.color,
                  '--lineage-text-color': getReadableTextColor(lineage.color),
                } as CSSProperties}
                onToggle={() => selectLineage(lineage.id)}
              >
                L{lineage.id + 1}
              </Toggle>
            );
          })}
          {canCreateLineage && (
            <Button
              aria-label="Create lineage"
              className="lineage-add-button"
              icon={<Plus size={17} strokeWidth={2.4} />}
              onClick={createLineage}
            />
          )}
        </div>
      </div>

      <div className="lineage-detail-row">
        <div className="lineage-detail">
          <span
            className="lineage-swatch"
            style={{ backgroundColor: selectedLineage?.color }}
            aria-hidden="true"
          />
          <span>{selectedLineage?.label ?? 'Lineage 1'}</span>
        </div>
        <Button
          aria-label="Delete lineage"
          className="lineage-delete-button"
          disabled={!canDeleteLineage}
          icon={<Trash2 size={16} strokeWidth={2.25} />}
          onClick={() => deleteLineage(selectedLineageId)}
        />
      </div>
    </CollapsibleSection>
  );
}

function getReadableTextColor(hexColor: string) {
  const normalized = hexColor.replace('#', '');
  const value = Number.parseInt(normalized, 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  const luminance = (red * 299 + green * 587 + blue * 114) / 1000;

  return luminance > 150 ? '#06080a' : '#ffffff';
}
