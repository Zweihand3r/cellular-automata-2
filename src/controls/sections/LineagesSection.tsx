import { Eye, EyeOff, GitBranch, Plus, Trash2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { MAX_LINEAGES } from '../../constants/lineages';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { IconButton } from '../components/IconButton';
import './LineagesSection.css';

export function LineagesSection() {
  const lineages = useInstrumentStore((state) => state.lineages);
  const selectedLineageId = useInstrumentStore((state) => state.selectedLineageId);
  const lineageColorEnabled = useInstrumentStore((state) => state.lineageColorEnabled);
  const createLineage = useInstrumentStore((state) => state.createLineage);
  const deleteLineage = useInstrumentStore((state) => state.deleteLineage);
  const selectLineage = useInstrumentStore((state) => state.selectLineage);
  const toggleLineageColor = useInstrumentStore((state) => state.toggleLineageColor);
  const activeLineages = lineages.filter((lineage) => !lineage.retired);
  const selectedLineage =
    lineages.find((lineage) => lineage.id === selectedLineageId) ?? lineages[0];
  const canShowLineageColor = activeLineages.length > 1;
  const canCreateLineage = lineages.length < MAX_LINEAGES;
  const canRetireLineage = selectedLineageId !== 0 && !selectedLineage?.retired;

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
          {activeLineages.map((lineage) => {
            const isSelected = lineage.id === selectedLineageId;

            return (
              <button
                key={lineage.id}
                type="button"
                className={`lineage-toggle ${isSelected ? 'is-active' : ''}`}
                aria-pressed={isSelected}
                style={{
                  '--lineage-color': lineage.color,
                  '--lineage-text-color': getReadableTextColor(lineage.color),
                } as CSSProperties}
                onClick={() => selectLineage(lineage.id)}
              >
                L{lineage.id + 1}
              </button>
            );
          })}
        </div>

        <IconButton
          className="lineage-add-button"
          label="Create lineage"
          disabled={!canCreateLineage}
          onClick={createLineage}
        >
          <Plus size={17} strokeWidth={2.4} />
        </IconButton>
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
        <IconButton
          label="Delete lineage"
          disabled={!canRetireLineage}
          onClick={() => deleteLineage(selectedLineageId)}
        >
          <Trash2 size={16} strokeWidth={2.25} />
        </IconButton>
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
