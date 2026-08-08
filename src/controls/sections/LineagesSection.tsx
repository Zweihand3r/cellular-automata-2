import { Blend, Eye, EyeOff, Plus, Skull, Trash2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { MAX_LINEAGES } from '../../constants/lineages';
import {
  selectLineageColorsActive,
  selectLineageMode,
  useInstrumentStore,
} from '../../state/useInstrumentStore';
import { getPerceivedBrightness, parseHexColor } from '../../utilities/colorUtils';
import { Button } from '../components/ui/Button';
import { ToolbarSliderPopover } from '../components/ui/ToolbarSliderPopover';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { Toggle } from '../components/ui/Toggle';
import { ToolbarLineageMenu } from '../components/domain/lineage/ToolbarLineageMenu';
import { HueSaturationLineageControls } from './lineage/HueSaturationLineageControls';
import { LineageIdentityPicker } from './lineage/LineageIdentityPicker';
import { LineageStrengthControl } from './lineage/LineageStrengthControl';
import { SeedLineageStampControl } from './lineage/SeedLineageStampControl';
import { TonalGradientControl } from './lineage/TonalGradientControl';
import './LineagesSection.css';

export function LineagesSection() {
  const lineageMode = useInstrumentStore(selectLineageMode);

  if (lineageMode === 'hue-saturation') {
    return (
      <CollapsibleSection
        className="lineages-section"
        sectionId="lineages"
        title="Lineages"
      >
        <HueSaturationLineageControls />
      </CollapsibleSection>
    );
  }

  return (
    <IndexedLineagesSection
      lineageFeaturesAvailable={lineageMode === 'indexed'}
    />
  );
}

function IndexedLineagesSection({
  lineageFeaturesAvailable,
}: {
  lineageFeaturesAvailable: boolean;
}) {
  const lineages = useInstrumentStore((state) => state.lineages);
  const selectedLineageId = useInstrumentStore((state) => state.selectedLineageId);
  const lineageColorsActive = useInstrumentStore(selectLineageColorsActive);
  const lineageMixAmount = useInstrumentStore((state) => state.lineageMixAmount);
  const deathLineagesEnabled = useInstrumentStore((state) => state.deathLineagesEnabled);
  const createLineage = useInstrumentStore((state) => state.createLineage);
  const deleteLineage = useInstrumentStore((state) => state.deleteLineage);
  const selectLineage = useInstrumentStore((state) => state.selectLineage);
  const setLineageIdentityColor = useInstrumentStore(
    (state) => state.setLineageIdentityColor,
  );
  const setLineageMixAmount = useInstrumentStore(
    (state) => state.setLineageMixAmount,
  );
  const toggleLineageColor = useInstrumentStore((state) => state.toggleLineageColor);
  const setDeathLineagesEnabled = useInstrumentStore((state) => state.setDeathLineagesEnabled);
  const toggleDeathLineages = useInstrumentStore((state) => state.toggleDeathLineages);
  const selectedLineage =
    lineages.find((lineage) => lineage.id === selectedLineageId) ?? lineages[0];
  const canCreateLineage = lineages.length < MAX_LINEAGES;
  const canDeleteLineage = selectedLineageId !== 0 && Boolean(selectedLineage);
  const selectedLineageLabel = selectedLineage?.label ?? 'Lineage 1';

  return (
    <CollapsibleSection
      className="lineages-section"
      controls={lineageFeaturesAvailable
        ? [
            {
              id: 'selected-lineage',
              visibility: 'collapsed',
              content: (
                <ToolbarLineageMenu
                  lineages={lineages}
                  selectedLineageId={selectedLineageId}
                  onSelect={selectLineage}
                />
              ),
            },
            {
              id: 'lineage-tint-strength',
              visibility: 'collapsed',
              content: (
                <ToolbarSliderPopover
                  ariaValueText={`${Math.round(lineageMixAmount * 100)}% tint`}
                  disabled={!lineageColorsActive}
                  icon={Blend}
                  label={`Adjust lineage tint strength, ${Math.round(lineageMixAmount * 100)}%`}
                  max={1}
                  min={0}
                  output={`${Math.round(lineageMixAmount * 100)}%`}
                  popoverLabel="Tint strength"
                  step={0.01}
                  value={lineageMixAmount}
                  onChange={setLineageMixAmount}
                />
              ),
            },
            {
              icon: EyeOff,
              label: 'Show lineage color',
              onToggle: toggleLineageColor,
              pressed: lineageColorsActive,
              pressedIcon: Eye,
              pressedLabel: 'Hide lineage color',
            },
            {
              icon: Skull,
              label: 'Preserve death lineages',
              onToggle: toggleDeathLineages,
              pressed: deathLineagesEnabled,
              pressedLabel: 'Clear death lineages',
              visibility: 'collapsed',
            },
          ]
        : undefined}
      sectionId="lineages"
      title={lineageFeaturesAvailable ? 'Lineages' : 'Enable Lineages'}
      titleAction={lineageFeaturesAvailable
        ? undefined
        : {
            icon: Plus,
            label: 'Enable lineages',
            onClick: createLineage,
          }}
    >
      <div
        aria-label="Select lineage"
        className="lineage-button-grid"
        role="group"
      >
        <div className="lineage-button-list">
          {lineages.map((lineage) => {
            const isSelected = lineage.id === selectedLineageId;

            return (
              <Toggle
                key={lineage.id}
                aria-label={`Select ${lineage.label}`}
                className="lineage-toggle"
                pressed={isSelected}
                style={{
                  '--lineage-color': lineage.color,
                  '--lineage-text-color': getReadableTextColor(lineage.color),
                } as CSSProperties}
                title={lineage.label}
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
          <span>{selectedLineageLabel}</span>
        </div>
        {selectedLineage && (
          <LineageIdentityPicker
            aria-label={`Choose identity color for ${selectedLineageLabel}`}
            value={selectedLineage.color}
            onSelect={(color) => (
              setLineageIdentityColor(selectedLineage.id, color)
            )}
          />
        )}
        <Button
          aria-label="Delete lineage"
          className="lineage-delete-button"
          disabled={!canDeleteLineage}
          icon={<Trash2 size={16} strokeWidth={2.25} />}
          onClick={() => deleteLineage(selectedLineageId)}
        />
      </div>

      <Switch
        checked={deathLineagesEnabled}
        label="Preserve death lineages"
        onChange={setDeathLineagesEnabled}
      />
      <fieldset
        aria-label="Lineage assignment and visual generation"
        className="lineage-feature-controls"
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
