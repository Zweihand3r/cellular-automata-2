import { Eye, EyeOff, GitBranch, Plus, Skull, Trash2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { MAX_LINEAGES } from '../../constants/lineages';
import {
  selectHasMultipleLineages,
  selectLineageColorsActive,
  useInstrumentStore,
} from '../../state/useInstrumentStore';
import { getPerceivedBrightness, parseHexColor } from '../../utilities/colorUtils';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { Toggle } from '../components/Toggle';
import { LineageStrengthControl } from './lineage/LineageStrengthControl';
import { SeedLineageStampControl } from './lineage/SeedLineageStampControl';
import { TonalGradientControl } from './lineage/TonalGradientControl';
import './LineagesSection.css';

export function LineagesSection() {
  const lineages = useInstrumentStore((state) => state.lineages);
  const selectedLineageId = useInstrumentStore((state) => state.selectedLineageId);
  const lineageFeaturesAvailable = useInstrumentStore(
    selectHasMultipleLineages,
  );
  const lineageColorsActive = useInstrumentStore(selectLineageColorsActive);
  const deathLineagesEnabled = useInstrumentStore((state) => state.deathLineagesEnabled);
  const createLineage = useInstrumentStore((state) => state.createLineage);
  const deleteLineage = useInstrumentStore((state) => state.deleteLineage);
  const selectLineage = useInstrumentStore((state) => state.selectLineage);
  const toggleLineageColor = useInstrumentStore((state) => state.toggleLineageColor);
  const setDeathLineagesEnabled = useInstrumentStore((state) => state.setDeathLineagesEnabled);
  const toggleDeathLineages = useInstrumentStore((state) => state.toggleDeathLineages);
  const selectedLineage =
    lineages.find((lineage) => lineage.id === selectedLineageId) ?? lineages[0];
  const canCreateLineage = lineages.length < MAX_LINEAGES;
  const canDeleteLineage = selectedLineageId !== 0 && Boolean(selectedLineage);

  return (
    <CollapsibleSection
      className="lineages-section"
      buttons={[
        {
          icon: EyeOff,
          label: 'Show lineage color',
          disabled: !lineageFeaturesAvailable,
          onToggle: toggleLineageColor,
          pressed: lineageColorsActive,
          pressedIcon: Eye,
          pressedLabel: 'Hide lineage color',
        },
        {
          icon: Skull,
          label: 'Preserve death lineages',
          disabled: !lineageFeaturesAvailable,
          onToggle: toggleDeathLineages,
          pressed: lineageFeaturesAvailable && deathLineagesEnabled,
          pressedLabel: 'Clear death lineages',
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

      <Checkbox
        checked={lineageFeaturesAvailable && deathLineagesEnabled}
        disabled={!lineageFeaturesAvailable}
        label="Preserve death lineages"
        onChange={setDeathLineagesEnabled}
      />
      <fieldset
        aria-label="Lineage assignment and visual generation"
        className="lineage-feature-controls"
        disabled={!lineageFeaturesAvailable}
      >
        <SeedLineageStampControl label="Seed Lineages" />
        <TonalGradientControl />
      </fieldset>
      <fieldset
        aria-label="Lineage appearance"
        className="lineage-feature-controls"
        disabled={!lineageColorsActive}
      >
        <LineageStrengthControl label="Tint strength" />
      </fieldset>
    </CollapsibleSection>
  );
}

function getReadableTextColor(hexColor: string) {
  const luminance = getPerceivedBrightness(parseHexColor(hexColor));

  return luminance > 150 ? '#06080a' : '#ffffff';
}
